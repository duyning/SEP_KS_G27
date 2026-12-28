/*
 * Module Điện, nước và phí dịch vụ · Mobile Expo.
 * Màn hình hoặc route cho điện nước.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «management-ui.tsx», «room-types-sheets.tsx», «utilities-sheets.tsx».
 * Điểm đọc đầu tiên gồm «HostUtilitiesScreen», «loadLedger», «allRows», «stats», «batch», «floors», «filteredRows».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * utilities.tsx · F00984 · docs/modules/M01.md. Mở qua /host/utilities. Kiểm tra layout và phiên theo màn hình.
 */
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InlineError } from '@/components/auth/inline-error';
import { PrimaryButton } from '@/components/auth/primary-button';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { useManagedProperty } from '@/components/host/management-ui';
import { CompactPropertyPicker } from '@/components/host/room-types-sheets';
import {
  UtilityDatePickerSheet,
  UtilityFilterSheet,
  UtilityFinalizeConfirmSheet,
  UtilityMenuSheet,
  UtilityMonthPickerSheet,
  type UtilityFilterValue,
} from '@/components/host/utilities-sheets';
import { UtilityRoomCard } from '@/components/host/utility-room-card';
import { ContentLoading } from '@/components/loading';
import { ConfirmDialog } from '@/components/profile/profile-ui';
import { useAuth } from '@/context/auth-context';
import { useHost } from '@/context/host-context';
import { tokenStore } from '@/services/auth';
import { HostError } from '@/services/host';
import {
  buildUtilityDraft,
  extractUtilityFloors,
  filterUtilityRows,
  findCarriedHandover,
  findNextPendingUtilityRow,
  formatUtilityMonth,
  hasRealUtilityEdit,
  parseUtilityDrafts,
  partitionUtilitySaveBatch,
  serializeUtilityDrafts,
  shiftUtilityMonth,
  summarizeUtilityStats,
  utilityCurrentMonth,
  utilityEntryPayload,
  utilityRowKey,
  validateUtilityRow,
  type UtilityBatchItem,
  type UtilityDraftPatch,
  type UtilityLedger,
  type UtilityRow,
  type UtilityStatusFilter,
} from '@/services/room-utilities';
import { fetchUtilityLedger, saveUtilityReadings } from '@/services/room-utilities-api';
import {
  clearUtilityDrafts,
  readUtilityDrafts,
  writeUtilityDrafts,
} from '@/services/room-utilities-draft';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.roomId && /^\d+$/.test(params.roomId)», «params.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)», «Object.keys(edits).length».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [host.allowed, propertyId, month, userId, reloadTick, initialRoomId, refreshing]», «useMemo [ledger]», «useMemo [allRows, edits]».
 * Điểm gọi chính gồm «useLocalSearchParams», «test», «Number», «utilityCurrentMonth», «useAuth», «useHost».
 * Các lời gọi cập nhật gồm «setNotice», «setReloadTick», «setUnsavedAction», «setEdits», «setJustFinalizedKey», «setConflictError».
 * Trả về cây giao diện cho React render.
 */
export default function HostUtilitiesScreen() {
  const params = useLocalSearchParams<{
    propertyId?: string;
    roomId?: string;
    month?: string;
  }>();
  const initialRoomId = params.roomId && /^\d+$/.test(params.roomId) ? Number(params.roomId) : null;
  const initialMonth =
    params.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)
      ? params.month
      : utilityCurrentMonth();

  const { user } = useAuth();
  const host = useHost();
  const { properties, property, select } = useManagedProperty(params.propertyId);
  const propertyId = property?.propertyId ?? null;
  const userId = user?.userId ?? null;

  /* Trạng thái «month» · kỳ tháng được cập nhật qua «setMonth». K03988 · Nơi đặt lại gồm handleSwitchMonth. */
  const [month, setMonth] = useState(initialMonth);
  /* Trạng thái «ledger» được cập nhật qua «setLedger». K03989 · Nơi đặt lại gồm loadLedger, handleConfirmFinalize. */
  const [ledger, setLedger] = useState<UtilityLedger | null>(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading». K03990 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. Nơi đặt lại gồm loadLedger. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing». K03991 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. Nơi đặt lại gồm loadLedger. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError». K03992 · Nơi đặt lại gồm loadLedger. */
  const [loadError, setLoadError] = useState<string | null>(null);
  /* Trạng thái «reloadTick» được cập nhật qua «setReloadTick» trong «HostUtilitiesScreen». */
  const [reloadTick, setReloadTick] = useState(0);

  /* Trạng thái «edits» được cập nhật qua «setEdits» trong «HostUtilitiesScreen». K03994 · Nơi đặt lại gồm loadLedger, handleConfirmFinalize. */
  const [edits, setEdits] = useState<Record<string, UtilityDraftPatch>>({});
  /* Trạng thái «unlockedKeys» được cập nhật qua «setUnlockedKeys». K03995 · Nơi đặt lại gồm loadLedger, handleConfirmFinalize. */
  const [unlockedKeys, setUnlockedKeys] = useState<Set<string>>(() => new Set());
  /* Trạng thái «expandedKey» được cập nhật qua «setExpandedKey». K03996 · Nơi đặt lại gồm loadLedger, handleGoNextRoom. */
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  /* Trạng thái «justFinalizedKey» được cập nhật qua «setJustFinalizedKey» trong «HostUtilitiesScreen». K03997 · Nơi đặt lại gồm loadLedger, handleConfirmFinalize, handleGoNextRoom. */
  const [justFinalizedKey, setJustFinalizedKey] = useState<string | null>(null);

  /* Trạng thái «search» được cập nhật qua «setSearch». K03998 · Nơi đặt lại gồm handleSwitchProperty. */
  const [search, setSearch] = useState('');
  /* Trạng thái «filters» được cập nhật qua «setFilters». K03999 · Nơi đặt lại gồm handleSwitchProperty, toggleStatusStat. */
  const [filters, setFilters] = useState<UtilityFilterValue>({
    status: 'ALL',
    floor: 'ALL',
    roomId: initialRoomId,
  });

  // Modals & sheets
  /* Trạng thái «monthPickerOpen» được cập nhật qua «setMonthPickerOpen». */
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  /* Trạng thái «filterSheetOpen» được cập nhật qua «setFilterSheetOpen». */
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  /* Trạng thái «menuOpen» được cập nhật qua «setMenuOpen». */
  const [menuOpen, setMenuOpen] = useState(false);
  /* Trạng thái «datePickerRowKey» được cập nhật qua «setDatePickerRowKey». */
  const [datePickerRowKey, setDatePickerRowKey] = useState<string | null>(null);
  /* Trạng thái «confirmItems» được cập nhật qua «setConfirmItems». K04004 · Nơi đặt lại gồm handleRequestFinalizeSingle, handleConfirmFinalize. */
  const [confirmItems, setConfirmItems] = useState<UtilityBatchItem[]>([]);
  /* Trạng thái «confirmBusy» được cập nhật qua «setConfirmBusy». K04005 · Nơi đặt lại gồm handleConfirmFinalize. */
  const [confirmBusy, setConfirmBusy] = useState(false);
  /* Trạng thái «confirmError» được cập nhật qua «setConfirmError». K04006 · Nơi đặt lại gồm handleRequestFinalizeSingle, handleConfirmFinalize. */
  const [confirmError, setConfirmError] = useState<string | null>(null);
  /* Trạng thái «unlockPromptKey» được cập nhật qua «setUnlockPromptKey». */
  const [unlockPromptKey, setUnlockPromptKey] = useState<string | null>(null);
  /* Trạng thái «unsavedAction» được cập nhật qua «setUnsavedAction» trong «HostUtilitiesScreen». */
  const [unsavedAction, setUnsavedAction] = useState<(() => void) | null>(null);
  /* Trạng thái «notice» được cập nhật qua «setNotice» trong «HostUtilitiesScreen». K04009 · Nơi đặt lại gồm handleSwitchProperty, handleSwitchMonth, handleSaveLocalDraft. */
  const [notice, setNotice] = useState<string | null>(null);
  /* Trạng thái «conflictError» được cập nhật qua «setConflictError» trong «HostUtilitiesScreen». K04010 · Nơi đặt lại gồm loadLedger, handleConfirmFinalize. */
  const [conflictError, setConflictError] = useState<string | null>(null);
  useRealtimeResource(['utility.*'],()=>{
    if(Object.keys(edits).length){setNotice('Có dữ liệu mới. Hãy lưu hoặc bỏ bản chỉnh sửa rồi làm mới để đối chiếu.');return;}
    setReloadTick(value=>value+1);
  },host.allowed&&Boolean(propertyId));

  /* Giữ «fetchGenRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fetchGenRef = useRef(0);
  /* Giữ «saveLockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const saveLockRef = useRef(false);
  /* Giữ «listRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const listRef = useRef<FlatList<UtilityRow> | null>(null);

  // Fetch utility ledger with stale-request protection
  /* Hiệu ứng liên quan đến «setLoading», «setLoadError», «setConflictError» khi phụ thuộc thay đổi, gồm «host.allowed», «propertyId», «month», «userId», «reloadTick», «initialRoomId», «refreshing». Hàm trả về phụ trách dọn dẹp. K04015 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    if (!host.allowed || !propertyId) {
      return;
    }

    const gen = ++fetchGenRef.current;
    const controller = new AbortController();

    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!refreshing», «!token», «gen !== fetchGenRef.current || controller.signal.aborted».
     * Điểm gọi chính gồm «tokenStore.get», «fetchUtilityLedger», «readUtilityDrafts», «parseUtilityDrafts», «data.rows.map», «utilityRowKey».
     * Các lời gọi cập nhật gồm «setLoading», «setLoadError», «setConflictError», «setLedger», «setUnlockedKeys», «setJustFinalizedKey».
     * Xử lý lỗi qua «Error», «catch», «cause».
     * Điểm gọi trong mã gồm «HostUtilitiesScreen».
     * H04194 được tham chiếu từ HostUtilitiesScreen.
     */
    async function loadLedger() {
      if (!refreshing) setLoading(true);
      setLoadError(null);
      setConflictError(null);

      try {
        const token = await tokenStore.get();
        if (!token) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        const data = await fetchUtilityLedger(propertyId!, month, token, controller.signal);
        if (gen !== fetchGenRef.current || controller.signal.aborted) return;

        setLedger(data);
        setUnlockedKeys(new Set());
        setJustFinalizedKey(null);

        // Restore local unfinished drafts for this (userId, propertyId, month)
        let restored: Record<string, UtilityDraftPatch> = {};
        if (userId) {
          const raw = await readUtilityDrafts(userId, propertyId!, month);
          if (gen !== fetchGenRef.current || controller.signal.aborted) return;
          if (raw) {
            try {
              const parsed = parseUtilityDrafts(raw);
              // Keep only edits for rows that exist and aren't already finalized identically
              const rowMap = new Map(data.rows.map(r => [utilityRowKey(r), r]));
              for (const [key, patch] of Object.entries(parsed)) {
                const targetRow = rowMap.get(key);
                if (targetRow && !targetRow.saved && hasRealUtilityEdit(targetRow, patch)) {
                  restored[key] = patch;
                }
              }
            } catch {
              await clearUtilityDrafts(userId, propertyId!, month).catch(() => undefined);
            }
          }
        }
        setEdits(restored);

        // Auto-expand navigated target room if present
        if (initialRoomId) {
          const target = data.rows.find(r => r.roomId === initialRoomId);
          setExpandedKey(target ? utilityRowKey(target) : null);
        } else {
          setExpandedKey(null);
        }
      } catch (cause) {
        if (gen !== fetchGenRef.current || controller.signal.aborted) return;
        setLoadError(
          cause instanceof Error
            ? cause.message
            : 'Chưa thể tải bảng ghi điện nước. Vui lòng thử lại.'
        );
      } finally {
        if (gen === fetchGenRef.current && !controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    void loadLedger();
    return () => {
      controller.abort();
    };
  }, [host.allowed, propertyId, month, userId, reloadTick, initialRoomId, refreshing]);

  /* Tính lại «allRows» khi phụ thuộc thay đổi, gồm «ledger». */
  /* Xử lý «allRows» trong phạm vi điện nước. */
  const allRows = useMemo(() => ledger?.rows || [], [ledger]);
  /* Tính lại «stats» khi phụ thuộc thay đổi, gồm «allRows», «edits». */
  /* Điểm gọi chính gồm «summarizeUtilityStats». */
  const stats = useMemo(() => summarizeUtilityStats(allRows, edits), [allRows, edits]);
  /* Tính lại «batch» khi phụ thuộc thay đổi, gồm «allRows», «edits». */
  /* Điểm gọi chính gồm «partitionUtilitySaveBatch». */
  const batch = useMemo(() => partitionUtilitySaveBatch(allRows, edits), [allRows, edits]);
  /* Tính lại «floors» khi phụ thuộc thay đổi, gồm «allRows». */
  /* Điểm gọi chính gồm «extractUtilityFloors». */
  const floors = useMemo(() => extractUtilityFloors(allRows), [allRows]);
  /* Tính lại «filteredRows» khi phụ thuộc thay đổi, gồm «allRows», «edits», «search», «filters». */
  /* Điểm gọi chính gồm «filterUtilityRows». */
  const filteredRows = useMemo(
    () =>
      filterUtilityRows(allRows, edits, {
        search,
        status: filters.status,
        floor: filters.floor,
        roomId: filters.roomId,
      }),
    [allRows, edits, search, filters]
  );

  const hasUnsavedChanges = stats.unsaved > 0;
  const isPreviewMonth = Boolean(ledger && ledger.month > ledger.currentMonth);
  const canEditPeriod = Boolean(ledger?.editable);

  /* Giữ tham chiếu hàm «guardUnsaved» khi phụ thuộc thay đổi, gồm «hasUnsavedChanges». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «hasUnsavedChanges».
   * Nhận «action: () => void» từ bên gọi.
   * Điểm gọi chính gồm «action».
   * Các lời gọi cập nhật gồm «setUnsavedAction».
   * Điểm gọi trong mã gồm «handleBack», «handleSwitchProperty», «handleSwitchMonth».
   */
  const guardUnsaved = useCallback(
    (action: () => void) => {
      if (hasUnsavedChanges) {
        setUnsavedAction(() => action);
      } else {
        action();
      }
    },
    [hasUnsavedChanges]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «guardUnsaved», «router.canGoBack», «router.back», «router.replace».
   * H04201 nhận thao tác từ E04383.
   */
  const handleBack = () => {
    guardUnsaved(() => {
      if (router.canGoBack()) router.back();
      else router.replace('/home');
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextPropertyId === propertyId».
   * Nhận «nextPropertyId: number» từ bên gọi.
   * Điểm gọi chính gồm «guardUnsaved», «select».
   * Các lời gọi cập nhật gồm «setFilters», «setSearch», «setNotice».
   * H04202 nhận thao tác từ E04373.
   */
  const handleSwitchProperty = (nextPropertyId: number) => {
    if (nextPropertyId === propertyId) return;
    guardUnsaved(() => {
      setFilters({ status: 'ALL', floor: 'ALL', roomId: null });
      setSearch('');
      setNotice(null);
      select(nextPropertyId);
    });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «nextMonth === month».
   * Nhận «nextMonth: string» từ bên gọi.
   * Điểm gọi chính gồm «guardUnsaved».
   * Các lời gọi cập nhật gồm «setNotice», «setMonth».
   * H04203 nhận thao tác từ E04374, E04376, E04401.
   */
  const handleSwitchMonth = (nextMonth: string) => {
    if (nextMonth === month) return;
    guardUnsaved(() => {
      setNotice(null);
      setMonth(nextMonth);
    });
  };

  /* Giữ tham chiếu hàm «handleChangeField» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý thao tác «handleChangeField» trong phạm vi điện nước.
   * Nhận «rowKey: string», «patch: UtilityDraftPatch» từ bên gọi.
   * Các lời gọi cập nhật gồm «setEdits», «setJustFinalizedKey», «setConflictError».
   */
  const handleChangeField = useCallback((rowKey: string, patch: UtilityDraftPatch) => {
    setEdits(prev => ({
      ...prev,
      [rowKey]: { ...(prev[rowKey] || {}), ...patch },
    }));
    setJustFinalizedKey(null);
    setConflictError(null);
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!userId || !propertyId», «rowNumber».
   * Nhận «rowNumber?: string» từ bên gọi.
   * Điểm gọi chính gồm «writeUtilityDrafts», «serializeUtilityDrafts».
   * Các lời gọi cập nhật gồm «setNotice».
   * Xử lý lỗi qua «catch».
   * H04205 nhận thao tác từ E04394.
   */
  const handleSaveLocalDraft = async (rowNumber?: string) => {
    if (!userId || !propertyId) return;
    try {
      await writeUtilityDrafts(userId, propertyId, month, serializeUtilityDrafts(edits));
      setNotice(
        rowNumber
          ? `Đã lưu bản nháp cục bộ phòng ${rowNumber} (chưa chốt kỳ).`
          : 'Đã lưu bản nháp cục bộ kỳ ghi này.'
      );
    } catch {
      setNotice('Chưa thể lưu bản nháp cục bộ trên thiết bị.');
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!validation.valid», «priorRow && linkedDraft», «priorVal.valid».
   * Nhận «row: UtilityRow» từ bên gọi.
   * Điểm gọi chính gồm «utilityRowKey», «findCarriedHandover», «buildUtilityDraft», «validateUtilityRow», «itemsToFinalize.push».
   * Các lời gọi cập nhật gồm «setConfirmError», «setConfirmItems».
   * H04206 nhận thao tác từ E04395.
   */
  const handleRequestFinalizeSingle = (row: UtilityRow) => {
    const key = utilityRowKey(row);
    const { priorRow, linkedDraft, carriedDate } = findCarriedHandover(row, allRows, edits);
    const draft = buildUtilityDraft(row, edits[key], linkedDraft);
    const validation = validateUtilityRow(row, draft);
    if (!validation.valid) return;

    const item: UtilityBatchItem = {
      key,
      row,
      draft,
      carried: carriedDate,
      validation,
      blockedByPrior: false,
      valid: true,
    };

    // If handover row in same room also has valid unsaved edit, include it so backend continuity passes
    const itemsToFinalize: UtilityBatchItem[] = [];
    if (priorRow && linkedDraft) {
      const priorKey = utilityRowKey(priorRow);
      const priorDraft = buildUtilityDraft(priorRow, edits[priorKey]);
      const priorVal = validateUtilityRow(priorRow, priorDraft);
      if (priorVal.valid) {
        itemsToFinalize.push({
          key: priorKey,
          row: priorRow,
          draft: priorDraft,
          carried: null,
          validation: priorVal,
          blockedByPrior: false,
          valid: true,
        });
      }
    }
    itemsToFinalize.push(item);

    setConfirmError(null);
    setConfirmItems(itemsToFinalize);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «saveLockRef.current || !propertyId || confirmItems.length === 0», «!token», «userId».
   * Điểm gọi chính gồm «tokenStore.get», «confirmItems.map», «utilityEntryPayload», «saveUtilityReadings», «writeUtilityDrafts», «serializeUtilityDrafts».
   * Các lời gọi cập nhật gồm «setConfirmBusy», «setConfirmError», «setConflictError», «setLedger», «setEdits», «setUnlockedKeys».
   * Xử lý lỗi qua «Error», «cause».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H04207 nhận thao tác từ E04407.
   */
  const handleConfirmFinalize = async () => {
    if (saveLockRef.current || !propertyId || confirmItems.length === 0) return;

    saveLockRef.current = true;
    setConfirmBusy(true);
    setConfirmError(null);
    setConflictError(null);

    const controller = new AbortController();
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');

      const payload = {
        propertyId,
        month,
        entries: confirmItems.map(item => utilityEntryPayload(item.row, item.draft)),
      };

      const freshLedger = await saveUtilityReadings(payload, token, controller.signal);
      const savedKeys = new Set(confirmItems.map(item => item.key));

      setLedger(freshLedger);
      setEdits(prev => {
        const next = { ...prev };
        for (const k of savedKeys) delete next[k];
        if (userId) {
          if (Object.keys(next).length > 0) {
            void writeUtilityDrafts(userId, propertyId, month, serializeUtilityDrafts(next));
          } else {
            void clearUtilityDrafts(userId, propertyId, month);
          }
        }
        return next;
      });
      setUnlockedKeys(prev => {
        const next = new Set(prev);
        for (const k of savedKeys) next.delete(k);
        return next;
      });

      const lastKey = confirmItems[confirmItems.length - 1].key;
      setJustFinalizedKey(lastKey);
      setConfirmItems([]);
      setNotice(
        confirmItems.length === 1
          ? `Đã chốt kỳ thành công phòng ${confirmItems[0].row.roomNumber}.`
          : `Đã chốt kỳ thành công ${confirmItems.length} phòng.`
      );
    } catch (cause) {
      const msg =
        cause instanceof Error ? cause.message : 'Chưa thể chốt kỳ điện nước. Vui lòng thử lại.';
      setConfirmError(msg);
      if (cause instanceof HostError && cause.status === 409) {
        setConflictError(
          `${msg} Nhấn "Tải lại kỳ ghi" để đồng bộ số liệu mới nhất trước khi gửi lại.`
        );
      }
    } finally {
      saveLockRef.current = false;
      setConfirmBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!nextRow», «idx >= 0».
   * Nhận «currentKey: string» từ bên gọi.
   * Điểm gọi chính gồm «findNextPendingUtilityRow», «utilityRowKey», «filteredRows.findIndex», «listRef.current.scrollToIndex».
   * Các lời gọi cập nhật gồm «setNotice», «setExpandedKey», «setJustFinalizedKey».
   * H04208 nhận thao tác từ E04398.
   */
  const handleGoNextRoom = (currentKey: string) => {
    const nextRow = findNextPendingUtilityRow(filteredRows, currentKey, edits);
    if (!nextRow) {
      setNotice('Đã hoàn tất ghi điện nước cho các phòng trong danh sách.');
      setExpandedKey(null);
      return;
    }
    const nextKey = utilityRowKey(nextRow);
    setExpandedKey(nextKey);
    setJustFinalizedKey(null);
    const idx = filteredRows.findIndex(r => utilityRowKey(r) === nextKey);
    if (idx >= 0) {
      listRef.current?.scrollToIndex({ index: idx, animated: true, viewPosition: 0.1 });
    }
  };

  const activeFilterCount =
    (filters.status !== 'ALL' ? 1 : 0) +
    (filters.floor !== 'ALL' ? 1 : 0) +
    (filters.roomId != null ? 1 : 0);

  const datePickerRow = datePickerRowKey
    ? allRows.find(r => utilityRowKey(r) === datePickerRowKey) || null
    : null;
  const datePickerDraft = datePickerRow
    ? buildUtilityDraft(datePickerRow, edits[datePickerRowKey!])
    : null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev.status === target».
   * Nhận «target: UtilityStatusFilter» từ bên gọi.
   * Các lời gọi cập nhật gồm «setFilters».
   * H04209 nhận thao tác từ E04377.
   */
  const toggleStatusStat = (target: UtilityStatusFilter) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status === target ? 'ALL' : target,
    }));
  };

  const listHeader = (
    <View style={s.listHeaderWrap}>
      {/* Compact Property & Period Selector */}
      <View style={s.periodBlock}>
        <CompactPropertyPicker
          properties={properties}
          property={property}
          /* xét nextPropertyId === propertyId · cập nhật qua setFilters, setSearch, setNotice. E04373 → H04202. */ onSelect={handleSwitchProperty}
        />

        <View style={s.monthBar}>
          <AnimatedPressable
            accessibilityLabel="Tháng trước"
            style={s.monthArrowBtn}
            /* xét nextMonth === month · cập nhật qua setNotice, setMonth. E04374 → H04203, H05695. */ onPress={() => handleSwitchMonth(shiftUtilityMonth(month, -1))}
          >
            <Feather name="chevron-left" size={18} color={c.forestInk} />
          </AnimatedPressable>

          <AnimatedPressable
            scaleTo={0.98}
            accessibilityRole="button"
            accessibilityLabel={`Đang chọn ${formatUtilityMonth(month)}. Chạm để đổi tháng`}
            style={s.monthCenterBtn}
            /* cập nhật qua setMonthPickerOpen. E04375. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMonthPickerOpen(true)}
          >
            <Feather name="calendar" size={15} color={c.primary} />
            <Text style={s.monthCenterText}>{formatUtilityMonth(month)}</Text>
            <Feather name="chevron-down" size={15} color={c.textSecondary} />
          </AnimatedPressable>

          <AnimatedPressable
            accessibilityLabel="Tháng sau"
            style={s.monthArrowBtn}
            /* xét nextMonth === month · cập nhật qua setNotice, setMonth. E04376 → H04203, H05695. */ onPress={() => handleSwitchMonth(shiftUtilityMonth(month, 1))}
          >
            <Feather name="chevron-right" size={18} color={c.forestInk} />
          </AnimatedPressable>
        </View>
      </View>

      {/* Preview / Inactive Period Notice */}
      {isPreviewMonth ? (
        <View style={s.infoBanner}>
          <Feather name="eye" size={15} color={c.primary} />
          <Text style={s.infoBannerText}>
            Tháng tương lai ở chế độ xem trước mốc đầu kỳ. Chuyển về tháng hiện tại hoặc quá khứ để
            ghi và chốt kỳ.
          </Text>
        </View>
      ) : ledger && !ledger.editable ? (
        <View style={s.warnBanner}>
          <Feather name="lock" size={15} color="#92400E" />
          <Text style={s.warnBannerText}>
            Nhà trọ chưa ở trạng thái hoạt động nên hiện chỉ có thể xem chỉ số điện nước.
          </Text>
        </View>
      ) : null}

      {/* Compact 4-Stat Overview Strip (strictly from FULL ledger.rows) */}
      <View style={s.statsStrip}>
        {(
          [
            ['ALL', 'Cần ghi', stats.total, c.forestInk],
            ['FINALIZED', 'Đã chốt', stats.completed, '#15803D'],
            ['UNRECORDED', 'Chưa ghi', stats.unrecorded, c.primary],
            ['UNSAVED', 'Chưa lưu', stats.unsaved, '#B45309'],
          ] as const
        ).map(([key, label, value, color]) => {
          const active = filters.status === key && key !== 'ALL';
          return (
            <AnimatedPressable
              key={key}
              scaleTo={0.97}
              accessibilityRole="button"
              accessibilityLabel={`${label}: ${value} phòng`}
              accessibilityState={{ selected: active }}
              style={[s.statTile, active && s.statTileActive]}
              /* xét prev.status === target · cập nhật qua setFilters. E04377 → H04209. */ onPress={() =>
                key === 'ALL'
                  ? setFilters(prev => ({ ...prev, status: 'ALL' }))
                  : toggleStatusStat(key)
              }
            >
              <Text style={[s.statVal, { color }]}>{value}</Text>
              <Text style={s.statLbl}>{label}</Text>
            </AnimatedPressable>
          );
        })}
      </View>

      {/* Search & Filter Row */}
      <View style={s.searchRow}>
        <View style={s.searchBox}>
          <Feather name="search" size={16} color={c.textMuted} />
          <TextInput
            style={s.searchInput}
            value={search}
            /* «Tìm mã phòng, tên người thuê...» · cập nhật qua setSearch. E04378. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setSearch}
            placeholder="Tìm mã phòng, tên người thuê..."
            placeholderTextColor={c.textMuted}
            returnKeyType="search"
          />
          {search.length > 0 ? (
            <AnimatedPressable accessibilityLabel="Xóa từ khóa tìm kiếm" /* hiển thị phụ thuộc nhánh của search.length > 0 · cập nhật qua setSearch. E04379. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSearch('')}>
              <Feather name="x-circle" size={16} color={c.textMuted} />
            </AnimatedPressable>
          ) : null}
        </View>

        <AnimatedPressable
          scaleTo={0.97}
          accessibilityLabel="Mở bộ lọc phòng điện nước"
          style={[s.filterBtn, activeFilterCount > 0 && s.filterBtnActive]}
          /* cập nhật qua setFilterSheetOpen. E04380. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setFilterSheetOpen(true)}
        >
          <Feather
            name="sliders"
            size={16}
            color={activeFilterCount > 0 ? '#FFFFFF' : c.forestInk}
          />
          {activeFilterCount > 0 ? (
            <Text style={s.filterBadgeText}>{activeFilterCount}</Text>
          ) : null}
        </AnimatedPressable>
      </View>

      {activeFilterCount > 0 || search.trim().length > 0 ? (
        <View style={s.filterSummaryRow}>
          <Text style={s.filterSummaryText}>
            Hiển thị {filteredRows.length}/{allRows.length} phòng
          </Text>
          <AnimatedPressable
            /* hiển thị phụ thuộc nhánh của activeFilterCount > 0 || search.trim().length > 0 · cập nhật qua setSearch, setFilters. E04381. */ onPress={() => {
              setSearch('');
              setFilters({ status: 'ALL', floor: 'ALL', roomId: null });
            }}
          >
            <Text style={s.resetFilterText}>Đặt lại bộ lọc</Text>
          </AnimatedPressable>
        </View>
      ) : null}

      {notice ? (
        <View style={s.infoBanner}>
          <Feather name="check-circle" size={15} color={c.primary} />
          <Text style={s.infoBannerText}>{notice}</Text>
        </View>
      ) : null}

      {conflictError ? (
        <View style={s.conflictBox}>
          <InlineError message={conflictError} />
          <AnimatedPressable
            scaleTo={0.98}
            style={s.conflictReloadBtn}
            /* hiển thị phụ thuộc nhánh của conflictError · cập nhật qua setReloadTick. E04382. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setReloadTick(prev => prev + 1)}
          >
            <Feather name="refresh-cw" size={14} color={c.primary} />
            <Text style={s.conflictReloadText}>Tải lại kỳ ghi</Text>
          </AnimatedPressable>
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
      {/* Compact Header */}
      <View style={s.header}>
        <AnimatedPressable
          accessibilityLabel="Quay lại"
          style={s.iconBtn}
          /* xét router.canGoBack(). E04383 → H04201. */ onPress={handleBack}
        >
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>

        <View style={s.headerCenter}>
          <Text style={s.headerTitle} numberOfLines={1}>
            Ghi điện nước
          </Text>
          <Text style={s.headerSub} numberOfLines={1}>
            {formatUtilityMonth(month)}
            {property?.name ? ` · ${property.name}` : ''}
          </Text>
        </View>

        <AnimatedPressable
          accessibilityLabel="Mở tùy chọn ghi điện nước"
          style={s.iconBtn}
          /* cập nhật qua setMenuOpen. E04384. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMenuOpen(true)}
        >
          <Feather name="more-horizontal" size={20} color={c.forestInk} />
        </AnimatedPressable>
      </View>

      {!host.allowed ? (
        <View style={s.centerCardWrap}>
          <View style={s.emptyCard}>
            <Feather name="lock" size={28} color={c.textSecondary} />
            <Text style={s.emptyTitle}>Bạn không có quyền truy cập</Text>
            <Text style={s.emptyDesc}>
              Chỉ tài khoản Chủ nhà trọ mới có quyền ghi và chốt chỉ số điện nước.
            </Text>
            <PrimaryButton title="Quay lại" /* «Quay lại» · hiển thị phụ thuộc nhánh của !host.allowed. E04385. */ onPress={() => router.back()} />
          </View>
        </View>
      ) : !propertyId ? (
        <View style={s.centerCardWrap}>
          <View style={s.emptyCard}>
            <Feather name="home" size={28} color={c.primary} />
            <Text style={s.emptyTitle}>Chưa có nhà trọ để ghi điện nước</Text>
            <Text style={s.emptyDesc}>
              Hãy đăng ký hoặc kích hoạt nhà trọ trước khi ghi chỉ số điện nước hàng tháng.
            </Text>
            <PrimaryButton title="Về danh sách nhà trọ" /* «Về danh sách nhà trọ» · hiển thị phụ thuộc nhánh của !propertyId. E04386. */ onPress={() => router.replace('/home')} />
          </View>
        </View>
      ) : loading && !ledger ? (
        <ContentLoading message="Đang tải bảng ghi điện nước..." />
      ) : loadError && !ledger ? (
        <View style={s.centerCardWrap}>
          <View style={s.emptyCard}>
            <InlineError message={loadError} />
            <PrimaryButton title="Thử tải lại" /* «Thử tải lại» · hiển thị phụ thuộc nhánh của loadError && !ledger · cập nhật qua setReloadTick. E04387. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setReloadTick(prev => prev + 1)} />
          </View>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <FlatList
            ref={listRef}
            data={filteredRows}
            keyExtractor={item => utilityRowKey(item)}
            ListHeaderComponent={listHeader}
            contentContainerStyle={s.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            /* hiển thị phụ thuộc nhánh của loadError && !ledger. E04388. */ onScrollToIndexFailed={() => undefined}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                /* hiển thị phụ thuộc nhánh của loadError && !ledger · xét hasUnsavedChanges · cập nhật qua setRefreshing, setReloadTick, setUnsavedAction. E04389 → H04200. */ onRefresh={() => {
                  guardUnsaved(() => {
                    setRefreshing(true);
                    setReloadTick(prev => prev + 1);
                  });
                }}
                tintColor={c.primary}
                colors={[c.primary]}
              />
            }
            ListEmptyComponent={
              <View style={s.emptyCard}>
                <Feather name="zap" size={26} color={c.primary} />
                <Text style={s.emptyTitle}>
                  {allRows.length === 0
                    ? 'Không có phòng cần ghi trong kỳ này'
                    : 'Không tìm thấy phòng phù hợp'}
                </Text>
                <Text style={s.emptyDesc}>
                  {allRows.length === 0
                    ? 'Chỉ những phòng có đợt thuê hoạt động trong tháng mới xuất hiện trong bảng ghi điện nước.'
                    : 'Thử xóa từ khóa tìm kiếm hoặc đặt lại bộ lọc trạng thái/tầng.'}
                </Text>
                {allRows.length > 0 ? (
                  <PrimaryButton
                    title="Đặt lại bộ lọc"
                    /* «Đặt lại bộ lọc» · hiển thị phụ thuộc nhánh của allRows.length > 0 · cập nhật qua setSearch, setFilters. E04390. */ onPress={() => {
                      setSearch('');
                      setFilters({ status: 'ALL', floor: 'ALL', roomId: null });
                    }}
                  />
                ) : null}
              </View>
            }
            renderItem={({ item }) => {
              const key = utilityRowKey(item);
              const { linkedDraft, carriedDate } = findCarriedHandover(item, allRows, edits);
              const draft = buildUtilityDraft(item, edits[key], linkedDraft);
              const validation = validateUtilityRow(item, draft);
              const edited = hasRealUtilityEdit(item, edits[key], linkedDraft);
              const isExpanded = expandedKey === key;
              const isUnlocked = unlockedKeys.has(key);
              const nextRoom = findNextPendingUtilityRow(filteredRows, key, edits);

              return (
                <UtilityRoomCard
                  row={item}
                  draft={draft}
                  validation={validation}
                  edited={edited}
                  expanded={isExpanded}
                  editable={canEditPeriod}
                  preview={isPreviewMonth}
                  unlockedFinalized={isUnlocked}
                  carriedDate={carriedDate}
                  justFinalized={justFinalizedKey === key}
                  hasNextRoom={Boolean(nextRoom)}
                  /* hiển thị phụ thuộc nhánh của loadError && !ledger · cập nhật qua setExpandedKey. E04391. Setter cục bộ, xem effect khi giá trị đổi. */ onToggleExpand={() =>
                    setExpandedKey(prev => (prev === key ? null : key))
                  }
                  /* hiển thị phụ thuộc nhánh của loadError && !ledger · cập nhật qua setEdits, setJustFinalizedKey, setConflictError. E04392 → H04204. */ onChangeField={patch => handleChangeField(key, patch)}
                  /* hiển thị phụ thuộc nhánh của loadError && !ledger · cập nhật qua setDatePickerRowKey. E04393. Setter cục bộ, xem effect khi giá trị đổi. */ onOpenDatePicker={() => setDatePickerRowKey(key)}
                  /* hiển thị phụ thuộc nhánh của loadError && !ledger · xét !userId || !propertyId · cập nhật qua setNotice. E04394 → H04205. */ onSaveLocalDraft={() => {
                    void handleSaveLocalDraft(item.roomNumber);
                  }}
                  /* hiển thị phụ thuộc nhánh của loadError && !ledger · xét !validation.valid · cập nhật qua setConfirmError, setConfirmItems. E04395 → H04206. */ onRequestFinalize={() => handleRequestFinalizeSingle(item)}
                  /* hiển thị phụ thuộc nhánh của loadError && !ledger · cập nhật qua setUnlockPromptKey. E04396. Setter cục bộ, xem effect khi giá trị đổi. */ onUnlockFinalized={() => setUnlockPromptKey(key)}
                  /* hiển thị phụ thuộc nhánh của loadError && !ledger · cập nhật qua setEdits, setUnlockedKeys. E04397. */ onDiscardRowEdit={() => {
                    setEdits(prev => {
                      const next = { ...prev };
                      delete next[key];
                      return next;
                    });
                    setUnlockedKeys(prev => {
                      const next = new Set(prev);
                      next.delete(key);
                      return next;
                    });
                  }}
                  /* hiển thị phụ thuộc nhánh của loadError && !ledger · xét !nextRow · cập nhật qua setNotice, setExpandedKey, setJustFinalizedKey. E04398 → H04208. */ onGoNextRoom={() => handleGoNextRoom(key)}
                />
              );
            }}
          />

          {/* Compact Sticky Batch Bar only when multiple valid unsaved drafts exist */}
          {canEditPeriod && batch.validItems.length >= 2 ? (
            <View style={s.batchFooter}>
              <View style={{ flex: 1 }}>
                <Text style={s.batchTitle}>
                  {batch.validItems.length} phòng sẵn sàng chốt kỳ
                </Text>
                <Text style={s.batchSub}>
                  {batch.invalidItems.length > 0
                    ? `${batch.invalidItems.length} phòng chưa hợp lệ sẽ giữ lại`
                    : 'Nhấn để xem tóm tắt và xác nhận chốt kỳ'}
                </Text>
              </View>
              <AnimatedPressable
                scaleTo={0.97}
                style={s.batchBtn}
                /* hiển thị phụ thuộc nhánh của canEditPeriod && batch.validItems.length >= 2 · cập nhật qua setConfirmError, setConfirmItems. E04399. */ onPress={() => {
                  setConfirmError(null);
                  setConfirmItems(batch.validItems);
                }}
              >
                <Text style={s.batchBtnText}>Chốt ({batch.validItems.length})</Text>
              </AnimatedPressable>
            </View>
          ) : null}
        </KeyboardAvoidingView>
      )}

      {/* Sheets & Dialogs */}
      <UtilityMonthPickerSheet
        visible={monthPickerOpen}
        selectedMonth={month}
        currentMonth={ledger?.currentMonth}
        /* cập nhật qua setMonthPickerOpen. E04400. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setMonthPickerOpen(false)}
        /* xét nextMonth === month · cập nhật qua setNotice, setMonth. E04401 → H04203. */ onSelect={handleSwitchMonth}
      />

      <UtilityFilterSheet
        visible={filterSheetOpen}
        value={filters}
        floors={floors}
        rows={allRows}
        /* cập nhật qua setFilterSheetOpen. E04402. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setFilterSheetOpen(false)}
        /* cập nhật qua setFilters. E04403. Setter cục bộ, xem effect khi giá trị đổi. */ onApply={setFilters}
      />

      {datePickerRow && datePickerDraft ? (
        <UtilityDatePickerSheet
          visible={Boolean(datePickerRow)}
          roomNumber={datePickerRow.roomNumber}
          selectedDate={datePickerDraft.readOn}
          minDate={datePickerRow.periodStart}
          maxDate={datePickerRow.latestReadOn}
          /* hiển thị phụ thuộc nhánh của datePickerRow && datePickerDraft · cập nhật qua setDatePickerRowKey. E04404. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDatePickerRowKey(null)}
          /* hiển thị phụ thuộc nhánh của datePickerRow && datePickerDraft · cập nhật qua setEdits, setJustFinalizedKey, setConflictError. E04405 → H04204. */ onSelect={isoDate => {
            if (datePickerRowKey) handleChangeField(datePickerRowKey, { readOn: isoDate });
          }}
        />
      ) : null}

      <UtilityFinalizeConfirmSheet
        visible={confirmItems.length > 0}
        month={month}
        items={confirmItems}
        busy={confirmBusy}
        error={confirmError}
        /* cập nhật qua setConfirmItems. E04406. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setConfirmItems([])}
        /* xét saveLockRef.current || !propertyId || confirmItems.length === 0 · cập nhật qua setConfirmBusy, setConfirmError, setConflictError. E04407 → H04207. */ onConfirm={() => {
          void handleConfirmFinalize();
        }}
      />

      <UtilityMenuSheet
        visible={menuOpen}
        validUnsavedCount={batch.validItems.length}
        hasAnyDrafts={hasUnsavedChanges}
        editable={canEditPeriod}
        /* cập nhật qua setMenuOpen. E04408. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setMenuOpen(false)}
        /* cập nhật qua setConfirmError, setConfirmItems. E04409. */ onBatchFinalize={() => {
          setConfirmError(null);
          setConfirmItems(batch.validItems);
        }}
        /* cập nhật qua setEdits, setUnlockedKeys, setNotice. E04410 → H05688. */ onClearDrafts={() => {
          setEdits({});
          setUnlockedKeys(new Set());
          if (userId && propertyId) {
            void clearUtilityDrafts(userId, propertyId, month);
          }
          setNotice('Đã hoàn tác toàn bộ thay đổi chưa chốt trong kỳ này.');
        }}
      />

      {unlockPromptKey ? (
        <ConfirmDialog
          title="Điều chỉnh chỉ số đã chốt?"
          description="Bản ghi này đã chốt kỳ. Việc điều chỉnh sẽ kiểm tra tính liên tục với các kỳ liền kề và yêu cầu xác nhận chốt lại."
          confirmLabel="Mở điều chỉnh"
          cancelLabel="Giữ nguyên"
          /* «Điều chỉnh chỉ số đã chốt?» · hiển thị phụ thuộc nhánh của unlockPromptKey · cập nhật qua setUnlockPromptKey. E04411. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setUnlockPromptKey(null)}
          /* «Điều chỉnh chỉ số đã chốt?» · hiển thị phụ thuộc nhánh của unlockPromptKey · cập nhật qua setUnlockPromptKey, setUnlockedKeys. E04412. */ onConfirm={() => {
            const key = unlockPromptKey;
            setUnlockPromptKey(null);
            setUnlockedKeys(prev => new Set(prev).add(key));
          }}
        />
      ) : null}

      {unsavedAction ? (
        <ConfirmDialog
          title="Có chỉ số chưa chốt kỳ"
          description={`Bạn đang có ${stats.unsaved} phòng có thay đổi chưa chốt lên hệ thống. Bạn muốn rời khỏi mà không lưu hay ở lại?`}
          confirmLabel="Rời khỏi"
          cancelLabel="Ở lại"
          /* «Có chỉ số chưa chốt kỳ» · hiển thị phụ thuộc nhánh của unsavedAction · cập nhật qua setUnsavedAction. E04413. Setter cục bộ, xem effect khi giá trị đổi. */ onCancel={() => setUnsavedAction(null)}
          /* «Có chỉ số chưa chốt kỳ» · hiển thị phụ thuộc nhánh của unsavedAction · cập nhật qua setUnsavedAction. E04414. */ onConfirm={() => {
            const action = unsavedAction;
            setUnsavedAction(null);
            action();
          }}
        />
      ) : null}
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
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: c.border,
    backgroundColor: c.background,
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  headerTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  headerSub: {
    fontSize: 12,
    color: c.textSecondary,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
  },
  listHeaderWrap: {
    gap: 10,
    marginBottom: 12,
  },
  periodBlock: {
    gap: 8,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  monthArrowBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthCenterBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  monthCenterText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  statsStrip: {
    flexDirection: 'row',
    gap: 8,
  },
  statTile: {
    flex: 1,
    backgroundColor: c.surface,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: c.border,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  statTileActive: {
    borderColor: c.primary,
    backgroundColor: c.softMint,
  },
  statVal: {
    fontSize: 17,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLbl: {
    fontSize: 11,
    fontWeight: '600',
    color: c.textSecondary,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: c.forestInk,
  },
  filterBtn: {
    minWidth: 44,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  filterBtnActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  filterBadgeText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  filterSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  filterSummaryText: {
    fontSize: 12.5,
    color: c.textSecondary,
  },
  resetFilterText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: c.forestInk,
  },
  warnBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  warnBannerText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#92400E',
  },
  conflictBox: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 8,
  },
  conflictReloadBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: authRadius.round,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.primary,
  },
  conflictReloadText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  centerCardWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  emptyCard: {
    backgroundColor: c.surface,
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: c.forestInk,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 13.5,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
  batchFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
  batchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: c.forestInk,
  },
  batchSub: {
    fontSize: 12,
    color: c.textSecondary,
  },
  batchBtn: {
    paddingHorizontal: 16,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  batchBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
