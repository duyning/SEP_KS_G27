/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Màn hình hoặc route cho hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «primary-button.tsx», «tokens.ts», «animated-pressable.tsx», «billing-sheets.tsx», «management-ui.tsx», «room-types-sheets.tsx».
 * Điểm đọc đầu tiên gồm «statusBadgeStyle», «HostBillingScreen», «loadLedger», «bills», «earlierDebt», «candidates», «roomOptions».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * billing.tsx · F00968 · docs/modules/M02.md. Mở qua /host/billing. Kiểm tra layout và phiên theo màn hình.
 */
import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams, type Href } from 'expo-router';
import {useRealtimeResource} from '@/hooks/use-realtime-resource';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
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
import {
  BillingDraftSheet,
  BillingFilterSheet,
  BillingScheduleSheet,
  type BillingFilterValue,
} from '@/components/host/billing-sheets';
import { Segments, useManagedProperty } from '@/components/host/management-ui';
import { CompactPropertyPicker } from '@/components/host/room-types-sheets';
import { UtilityMonthPickerSheet } from '@/components/host/utilities-sheets';
import { ContentLoading } from '@/components/loading';
import { useReducedMotionPreference } from '@/constants/motion';
import { useHost } from '@/context/host-context';
import { tokenStore } from '@/services/auth';
import {
  BILL_STATUS_LABELS,
  billTotals,
  candidateNeedsBilling,
  candidateNeedsSupplementalUtilities,
  candidateUtilitiesTotal,
  describeCycle,
  filterBills,
  filterCandidates,
  formatBillCode,
  formatBillMoney,
  formatBillingMonthShort,
  formatIsoDateShort,
  vndValue,
  type BillKind,
  type BillStatus,
  type BillingBill,
  type BillingCandidate,
  type BillingDraftPayload,
  type BillingLedger,
  type CheckoutStatement,
  type BillingSchedulePayload,
} from '@/services/room-billing';
import {
  fetchBillingLedger,
  approveSettlement,
  issueBillingBill,
  saveBillingDraft,
  saveBillingSchedule,
} from '@/services/room-billing-api';
import { exportBillsCsvReport } from '@/services/room-billing-export';
import {
  formatUtilityMonth,
  shiftUtilityMonth,
  utilityCurrentMonth,
} from '@/services/room-utilities';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status».
 * Nhận «status: BillStatus» từ bên gọi.
 * Điểm gọi trong mã gồm «renderBillCard».
 * H03991 được tham chiếu từ renderBillCard.
 */
function statusBadgeStyle(status: BillStatus) {
  switch (status) {
    case 'PAID':
      return { bg: '#DCFCE7', fg: '#166534' };
    case 'PARTIAL':
      return { bg: '#FEF3C7', fg: '#92400E' };
    case 'DRAFT':
      return { bg: '#F1F5F3', fg: c.textSecondary };
    default:
      return { bg: '#E6F4F1', fg: '#06665C' };
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «params.roomId && /^\d+$/.test(params.roomId)», «params.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)», «params.tab === 'candidates'».
 * Hook và phụ thuộc trực tiếp gồm «useCallback [host.allowed, propertyId, month]», «useFocusEffect», «useCallback [loadLedger]».
 * Điểm gọi chính gồm «useLocalSearchParams», «test», «Number», «utilityCurrentMonth», «useHost», «useReducedMotionPreference».
 * Các lời gọi cập nhật gồm «setRefreshing», «setLoading», «setLoadError», «setLedger».
 * Xử lý lỗi qua «Error», «cause».
 * Trả về cây giao diện cho React render.
 */
export default function HostBillingScreen() {
  const params = useLocalSearchParams<{
    propertyId?: string;
    roomId?: string;
    month?: string;
    tab?: string;
  }>();
  const initialRoomId = params.roomId && /^\d+$/.test(params.roomId) ? Number(params.roomId) : null;
  const initialMonth =
    params.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(params.month)
      ? params.month
      : utilityCurrentMonth();

  const host = useHost();
  const reducedMotion = useReducedMotionPreference();
  const { properties, property, select } = useManagedProperty(params.propertyId);
  const propertyId = property?.propertyId ?? null;

  /* Trạng thái «month» · kỳ tháng được cập nhật qua «setMonth». */
  const [month, setMonth] = useState(initialMonth);
  /* Trạng thái «invoiceTypeScope» được cập nhật qua «setInvoiceTypeScope». */
  const [invoiceTypeScope, setInvoiceTypeScope] = useState<'RENT_AND_SERVICE' | 'UTILITIES' | 'ALL'>('RENT_AND_SERVICE');
  /* Trạng thái «tab» được cập nhật qua «setTab». K03560 · Nơi đặt lại gồm handleSaveAndIssue. */
  const [tab, setTab] = useState<'bills' | 'candidates'>(
    params.tab === 'candidates' ? 'candidates' : 'bills'
  );
  /* Trạng thái «ledger» được cập nhật qua «setLedger» trong «HostBillingScreen». K03561 · Nơi đặt lại gồm handleSaveSchedule. */
  const [ledger, setLedger] = useState<BillingLedger | null>(null);
  /* Trạng thái «loading» được cập nhật qua «setLoading» trong «HostBillingScreen». K03562 · Ban đầu true. true là đang chờ dữ liệu, false là đã ra khỏi trạng thái chờ. */
  const [loading, setLoading] = useState(true);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing» trong «HostBillingScreen». K03563 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. */
  const [refreshing, setRefreshing] = useState(false);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError» trong «HostBillingScreen». */
  const [loadError, setLoadError] = useState<string | null>(null);
  /* Trạng thái «notice» được cập nhật qua «setNotice». K03565 · Nơi đặt lại gồm handleSaveDraft, handleSaveAndIssue, handleSaveSchedule. */
  const [notice, setNotice] = useState<string | null>(null);

  /* Trạng thái «search» được cập nhật qua «setSearch». */
  const [search, setSearch] = useState('');
  /* Trạng thái «filters» được cập nhật qua «setFilters». */
  const [filters, setFilters] = useState<BillingFilterValue>({
    status: 'ALL',
    roomId: initialRoomId,
  });

  // Sheets
  /* Trạng thái «monthPickerOpen» được cập nhật qua «setMonthPickerOpen». */
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  /* Trạng thái «filterSheetOpen» được cập nhật qua «setFilterSheetOpen». */
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  /* Trạng thái «menuOpen» được cập nhật qua «setMenuOpen». */
  const [menuOpen, setMenuOpen] = useState(false);

  /* Trạng thái «draftModal» được cập nhật qua «setDraftModal». K03571 · Nơi đặt lại gồm handleSaveDraft, handleSaveAndIssue, renderCandidateCard. */
  const [draftModal, setDraftModal] = useState<{
    candidate: BillingCandidate;
    kind: BillKind;
    bill: BillingBill | null;
  } | null>(null);
  /* Trạng thái «scheduleCandidate» được cập nhật qua «setScheduleCandidate». K03572 · Nơi đặt lại gồm handleSaveSchedule, renderCandidateCard. */
  const [scheduleCandidate, setScheduleCandidate] = useState<BillingCandidate | null>(null);
  /* Trạng thái «sheetBusy» được cập nhật qua «setSheetBusy». K03573 · Nơi đặt lại gồm handleSaveDraft, handleSaveAndIssue, handleSaveSchedule. */
  const [sheetBusy, setSheetBusy] = useState(false);
  /* Trạng thái «sheetError» được cập nhật qua «setSheetError». K03574 · Nơi đặt lại gồm handleSaveDraft, handleSaveAndIssue, handleSaveSchedule. */
  const [sheetError, setSheetError] = useState<string | null>(null);

  /* Giữ «fetchGenRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fetchGenRef = useRef(0);
  /* Giữ «actionLockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const actionLockRef = useRef(false);

  /* Giữ tham chiếu hàm «loadLedger» khi phụ thuộc thay đổi, gồm «host.allowed», «propertyId», «month». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!host.allowed || !propertyId», «isRefresh», «!token».
   * Nhận «isRefresh = false» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «fetchBillingLedger».
   * Các lời gọi cập nhật gồm «setRefreshing», «setLoading», «setLoadError», «setLedger».
   * Xử lý lỗi qua «Error», «cause».
   * Điểm gọi trong mã gồm «HostBillingScreen», «handleSaveDraft», «handleSaveAndIssue».
   */
  const loadLedger = useCallback(
    async (isRefresh = false) => {
      if (!host.allowed || !propertyId) return;
      const gen = ++fetchGenRef.current;
      const controller = new AbortController();
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setLoadError(null);

      try {
        const token = await tokenStore.get();
        if (!token) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
        const data = await fetchBillingLedger(propertyId, month, token, controller.signal);
        if (gen === fetchGenRef.current && !controller.signal.aborted) {
          setLedger(data);
        }
      } catch (cause) {
        if (gen === fetchGenRef.current && !controller.signal.aborted) {
          setLoadError(
            cause instanceof Error
              ? cause.message
              : 'Không thể tải dữ liệu phiếu thu và công nợ.'
          );
        }
      } finally {
        if (gen === fetchGenRef.current && !controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [host.allowed, propertyId, month]
  );
  useRealtimeResource(['invoice.*','payment.*','utility.*','contract.signed','room.availability.changed'],()=>{void loadLedger(true);},host.allowed&&Boolean(propertyId));

  useFocusEffect(
    useCallback(() => {
      void loadLedger(false);
    }, [loadLedger])
  );

  /* Tính lại «bills» khi phụ thuộc thay đổi, gồm «ledger». */
  /* Xử lý «bills» trong phạm vi hóa đơn và công nợ. */
  const bills = useMemo(() => ledger?.bills || [], [ledger]);
  /* Tính lại «earlierDebt» khi phụ thuộc thay đổi, gồm «ledger». */
  /* Xử lý «earlierDebt» trong phạm vi hóa đơn và công nợ. */
  const earlierDebt = useMemo(() => ledger?.earlierDebt || [], [ledger]);
  /* Tính lại «candidates» khi phụ thuộc thay đổi, gồm «ledger». */
  /* Kiểm tra điều kiện «candidates» trong phạm vi hóa đơn và công nợ. */
  const candidates = useMemo(() => ledger?.candidates || [], [ledger]);

  /* Tính lại «roomOptions» khi phụ thuộc thay đổi, gồm «candidates», «bills», «earlierDebt». */
  /* Điểm gọi chính gồm «map.set», «map», «map.entries». */
  const roomOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of [...candidates, ...bills, ...earlierDebt]) {
      map.set(item.roomId, item.roomNumber);
    }
    return Array.from(map.entries()).map(([roomId, roomNumber]) => ({ roomId, roomNumber }));
  }, [candidates, bills, earlierDebt]);

  /* Tính lại «scopedBills» khi phụ thuộc thay đổi, gồm «bills», «invoiceTypeScope». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «invoiceTypeScope === 'ALL'», «b.kind === 'UTILITIES'», «invoiceTypeScope === 'UTILITIES'».
   * Điểm gọi chính gồm «bills.filter».
   */
  const scopedBills = useMemo(() => {
    if (invoiceTypeScope === 'ALL') return bills;
    return bills.filter(b => {
      const t = b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE');
      return invoiceTypeScope === 'UTILITIES' ? t === 'UTILITIES' : t !== 'UTILITIES';
    });
  }, [bills, invoiceTypeScope]);

  /* Tính lại «scopedEarlierDebt» khi phụ thuộc thay đổi, gồm «earlierDebt», «invoiceTypeScope». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «invoiceTypeScope === 'ALL'», «b.kind === 'UTILITIES'», «invoiceTypeScope === 'UTILITIES'».
   * Điểm gọi chính gồm «earlierDebt.filter».
   */
  const scopedEarlierDebt = useMemo(() => {
    if (invoiceTypeScope === 'ALL') return earlierDebt;
    return earlierDebt.filter(b => {
      const t = b.invoiceType || (b.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE');
      return invoiceTypeScope === 'UTILITIES' ? t === 'UTILITIES' : t !== 'UTILITIES';
    });
  }, [earlierDebt, invoiceTypeScope]);

  /* Tính lại «filteredBills» khi phụ thuộc thay đổi, gồm «scopedBills», «scopedEarlierDebt», «filters», «search». */
  /* Điểm gọi chính gồm «filterBills». */
  const filteredBills = useMemo(
    () =>
      filterBills(scopedBills, scopedEarlierDebt, {
        status: filters.status,
        roomId: filters.roomId,
        query: search,
      }),
    [scopedBills, scopedEarlierDebt, filters, search]
  );

  /* Tính lại «filteredCandidates» khi phụ thuộc thay đổi, gồm «candidates», «filters.roomId», «search». */
  /* Điểm gọi chính gồm «filterCandidates». */
  const filteredCandidates = useMemo(
    () => filterCandidates(candidates, { roomId: filters.roomId, query: search }),
    [candidates, filters.roomId, search]
  );

  /* Tính lại «pendingCandidateCount» khi phụ thuộc thay đổi, gồm «candidates». */
  /* Điểm gọi chính gồm «candidates.filter». */
  const pendingCandidateCount = useMemo(
    () => candidates.filter(candidateNeedsBilling).length,
    [candidates]
  );

  // Totals computed from complete filtered bill set (excludes DRAFT) & authoritative backend monthly stats
  /* Tính lại «totals» khi phụ thuộc thay đổi, gồm «filteredBills». */
  /* Điểm gọi chính gồm «billTotals». */
  const totals = useMemo(() => billTotals(filteredBills), [filteredBills]);
  /* Tính lại «activeStats» khi phụ thuộc thay đổi, gồm «ledger», «invoiceTypeScope», «filters», «search». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «filters.status !== 'ALL' || filters.roomId != null || search.trim()», «invoiceTypeScope === 'RENT_AND_SERVICE'», «invoiceTypeScope === 'UTILITIES'».
   * Điểm gọi chính gồm «search.trim».
   */
  const activeStats = useMemo(() => {
    if (filters.status !== 'ALL' || filters.roomId != null || search.trim()) return null;
    if (invoiceTypeScope === 'RENT_AND_SERVICE') return ledger?.rentServiceStats ?? null;
    if (invoiceTypeScope === 'UTILITIES') return ledger?.utilityStats ?? null;
    return null;
  }, [ledger, invoiceTypeScope, filters, search]);

  const [expandedStatement, setExpandedStatement] = useState<number | null>(null);
  const handleSettlement = async (item: CheckoutStatement) => {
    if (!propertyId || actionLockRef.current) return;
    actionLockRef.current = true;
    setSheetBusy(true);
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      await approveSettlement(propertyId, item, token, new AbortController().signal);
      setNotice('Đã duyệt phiếu tất toán.');
      setExpandedStatement(null);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Chưa thể duyệt tất toán.');
    } finally {
      actionLockRef.current = false;
      setSheetBusy(false);
      void loadLedger(true);
    }
  };

  const handleSaveDraft = async (payload: BillingDraftPayload) => {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setSheetBusy(true);
    setSheetError(null);
    const controller = new AbortController();
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      const saved = await saveBillingDraft(payload, token, controller.signal);
      setDraftModal(null);
      setNotice(`Đã lưu bản nháp phiếu ${formatBillCode(saved.id)}.`);
      void loadLedger(true);
    } catch (cause) {
      setSheetError(cause instanceof Error ? cause.message : 'Chưa thể lưu bản nháp phiếu.');
    } finally {
      actionLockRef.current = false;
      setSheetBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «actionLockRef.current», «!token», «cause instanceof Error».
   * Nhận «payload: BillingDraftPayload» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «saveBillingDraft», «issueBillingBill», «formatBillCode», «loadLedger».
   * Các lời gọi cập nhật gồm «setSheetBusy», «setSheetError», «setDraftModal», «setNotice», «setTab».
   * Xử lý lỗi qua «Error», «cause».
   * H04006 nhận thao tác từ E03965.
   */
  const handleSaveAndIssue = async (payload: BillingDraftPayload) => {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setSheetBusy(true);
    setSheetError(null);
    const controller = new AbortController();
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      const saved = await saveBillingDraft(payload, token, controller.signal);
      const issued = await issueBillingBill(saved.id, saved.revision, token, controller.signal);
      setDraftModal(null);
      setNotice(`Đã phát hành phiếu ${formatBillCode(issued.id)} (chưa thanh toán).`);
      setTab('bills');
      void loadLedger(true);
    } catch (cause) {
      setSheetError(cause instanceof Error ? cause.message : 'Chưa thể phát hành phiếu thu.');
    } finally {
      actionLockRef.current = false;
      setSheetBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «actionLockRef.current», «!token», «cause instanceof Error».
   * Nhận «payload: BillingSchedulePayload» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «saveBillingSchedule».
   * Các lời gọi cập nhật gồm «setSheetBusy», «setSheetError», «setLedger», «setScheduleCandidate», «setNotice».
   * Xử lý lỗi qua «Error», «cause».
   * H04007 nhận thao tác từ E03967.
   */
  const handleSaveSchedule = async (payload: BillingSchedulePayload) => {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setSheetBusy(true);
    setSheetError(null);
    const controller = new AbortController();
    try {
      const token = await tokenStore.get();
      if (!token) throw new Error('Phiên đăng nhập đã hết hạn.');
      const nextLedger = await saveBillingSchedule(payload, token, controller.signal);
      setLedger(nextLedger);
      setScheduleCandidate(null);
      setNotice('Đã lưu chu kỳ thu tiền phòng.');
    } catch (cause) {
      setSheetError(cause instanceof Error ? cause.message : 'Chưa thể lưu chu kỳ thu tiền.');
    } finally {
      actionLockRef.current = false;
      setSheetBusy(false);
    }
  };

  /*
   * Điểm gọi chính gồm «exportBillsCsvReport».
   * Các lời gọi cập nhật gồm «setNotice».
   * Xử lý lỗi qua «catch».
   * H04008 nhận thao tác từ E03970.
   */
  const handleExportCsv = async () => {
    try {
      await exportBillsCsvReport(filteredBills, {
        propertyName: property?.name || '',
        month,
      });
      setNotice('Đã chuẩn bị tệp báo cáo phiếu thu CSV.');
    } catch {
      setNotice('Chưa thể xuất báo cáo CSV lúc này.');
    }
  };

  const activeFilterCount = (filters.status !== 'ALL' ? 1 : 0) + (filters.roomId != null ? 1 : 0);

  const listHeader = (
    <View style={s.headerSections}>
      {/* Property & Month Picker */}
      <View style={{ gap: 8 }}>
        <CompactPropertyPicker
          properties={properties}
          property={property}
          /* cập nhật qua setLedger, setFilters, setSearch. E03935. */ onSelect={nextId => {
            if (nextId !== propertyId) {
              setLedger(null);
              setFilters({ status: 'ALL', roomId: null });
              setSearch('');
              select(nextId);
            }
          }}
        />

        <View style={s.monthBar}>
          <AnimatedPressable
            accessibilityLabel="Kỳ trước"
            style={s.monthArrowBtn}
            /* cập nhật qua setLedger, setMonth. E03936 → H05695. */ onPress={() => {
              setLedger(null);
              setMonth(prev => shiftUtilityMonth(prev, -1));
            }}
          >
            <Feather name="chevron-left" size={18} color={c.forestInk} />
          </AnimatedPressable>

          <AnimatedPressable
            scaleTo={0.98}
            style={s.monthCenterBtn}
            /* cập nhật qua setMonthPickerOpen. E03937. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMonthPickerOpen(true)}
          >
            <Feather name="calendar" size={15} color={c.primary} />
            <Text style={s.monthCenterText}>Kỳ {formatBillingMonthShort(month)}</Text>
            <Feather name="chevron-down" size={15} color={c.textSecondary} />
          </AnimatedPressable>

          <AnimatedPressable
            accessibilityLabel="Kỳ sau"
            style={s.monthArrowBtn}
            /* cập nhật qua setLedger, setMonth. E03938 → H05695. */ onPress={() => {
              setLedger(null);
              setMonth(prev => shiftUtilityMonth(prev, 1));
            }}
          >
            <Feather name="chevron-right" size={18} color={c.forestInk} />
          </AnimatedPressable>
        </View>
      </View>

      {/* Invoice Type Segmented Switcher (Phòng & dịch vụ | Điện & nước | Tất cả) */}
      <Segments
        items={[
          ['RENT_AND_SERVICE', 'Phòng & dịch vụ'],
          ['UTILITIES', 'Điện & nước'],
          ['ALL', 'Tất cả'],
        ]}
        value={invoiceTypeScope}
        /* cập nhật qua setInvoiceTypeScope. E03939. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={next => setInvoiceTypeScope(next as 'RENT_AND_SERVICE' | 'UTILITIES' | 'ALL')}
      />

      {ledger?.month === month && ledger.settlements?.map(item => {
        const t = item.totals;
        const expanded = expandedStatement === item.tenancyId;
        const refund = vndValue(t.refund) > 0n;
        return (
          <View key={item.tenancyId} style={s.billCard}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
              onPress={() => setExpandedStatement(expanded ? null : item.tenancyId)}>
              <Text style={s.cardRoomTitle}>Tất toán phòng {item.roomNumber} · {item.tenantName}</Text>
              <Text style={s.metaText}>{item.approvedAt ? 'Đã duyệt' : item.changed ? 'Cần kiểm tra lại' : 'Chờ duyệt'} · {expanded ? 'Thu gọn' : 'Xem chi tiết'}</Text>
              <Text style={s.moneyVal}>{refund ? 'Cần hoàn' : vndValue(t.collect) > 0n ? 'Cần thu' : 'Đã đủ'} {formatBillMoney(refund ? t.refund : t.collect)}</Text>
            </Pressable>
            {expanded && <>
              <Text style={s.metaText}>Nhận {formatIsoDateShort(t.start)} · Trả {formatIsoDateShort(t.checkout)}</Text>
              {t.chargedThrough < t.checkout && <Text style={s.metaText}>Ngày bàn giao tính cho khách mới.</Text>}
              <Text style={s.metaText}>Phòng {formatBillMoney(t.rent)} · Dịch vụ {formatBillMoney(t.services)}</Text>
              <Text style={s.metaText}>Điện {formatBillMoney(t.electricity)} · Nước {formatBillMoney(t.water)}</Text>
              <Text style={s.metaText}>Khoản khác {formatBillMoney(t.other)} · Đã phát hành {formatBillMoney(t.issued)}</Text>
              <Text style={s.moneyVal}>Đã thu {formatBillMoney(t.paid)}</Text>
              <Text style={s.metaText}>Đối chiếu cả đợt thuê trên NestHub, chưa trừ cọc. Duyệt phiếu không tự thu, hoàn tiền hay sửa hóa đơn.</Text>
              {t.warning && <InlineError message={t.warning} />}
              {!item.approvedAt && <PrimaryButton title="Duyệt tất toán" disabled={sheetBusy || !!t.warning}
                onPress={() => void handleSettlement(item)} />}
            </>}
          </View>
        );
      })}

      {/* Financial Overview Hero Card */}
      <View style={s.financeCard}>
        <View style={s.rowBetween}>
          <Text style={s.financeEyebrow}>CÔNG NỢ PHÁT SINH THÁNG</Text>
          {totals.overdueCount > 0 ? (
            <View style={s.overdueChip}>
              <Feather name="alert-circle" size={11} color="#FEF2F2" />
              <Text style={s.overdueChipText}>{totals.overdueCount} quá hạn</Text>
            </View>
          ) : activeStats && activeStats.prepaidRoomCount > 0 ? (
            <Text style={s.financePctText}>{activeStats.prepaidRoomCount} phòng đã đóng trước</Text>
          ) : (
            <Text style={s.financePctText}>{totals.paidPercent}% đã thu</Text>
          )}
        </View>

        <Text style={s.financeHeroAmount}>
          {formatBillMoney(activeStats ? activeStats.debtInMonthTotal : totals.outstanding)}
        </Text>

        <View style={s.progressTrack}>
          <View style={[s.progressFill, { width: `${totals.paidPercent}%` }]} />
        </View>

        <View style={s.financeGrid}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.financeSubLbl}>Phát hành tháng</Text>
            <Text style={s.financeSubVal}>
              {formatBillMoney(activeStats ? activeStats.issuedInMonthTotal : totals.total)}
            </Text>
          </View>
          <View style={s.financeSep} />
          <View style={{ flex: 1, gap: 2, alignItems: 'flex-end' }}>
            <Text style={s.financeSubLbl}>Thực thu tháng</Text>
            <Text style={[s.financeSubVal, { color: '#7EE2CE' }]}>
              {formatBillMoney(activeStats ? activeStats.collectedInMonthTotal : totals.paid)}
            </Text>
          </View>
        </View>
      </View>

      {/* 2 Main Tabs (Segmented Control) */}
      <Segments
        items={[
          ['bills', `Hóa đơn (${bills.length})`],
          ['candidates', `Cần lập hóa đơn (${pendingCandidateCount})`],
        ]}
        value={tab}
        /* cập nhật qua setTab. E03940. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={next => setTab(next as 'bills' | 'candidates')}
      />

      {/* Search & Filter Row */}
      <View style={s.searchRow}>
        <View style={s.searchBox}>
          <Feather name="search" size={16} color={c.textMuted} />
          <TextInput
            style={s.searchInput}
            value={search}
            /* «Tìm mã hóa đơn, phòng, người thuê...» · cập nhật qua setSearch. E03941. Setter cục bộ, xem effect khi giá trị đổi. */ onChangeText={setSearch}
            placeholder="Tìm mã hóa đơn, phòng, người thuê..."
            placeholderTextColor={c.textMuted}
            returnKeyType="search"
          />
          {search.length > 0 ? (
            <AnimatedPressable /* hiển thị phụ thuộc nhánh của search.length > 0 · cập nhật qua setSearch. E03942. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setSearch('')}>
              <Feather name="x-circle" size={16} color={c.textMuted} />
            </AnimatedPressable>
          ) : null}
        </View>

        <AnimatedPressable
          scaleTo={0.97}
          accessibilityLabel="Mở bộ lọc hóa đơn"
          style={[s.filterBtn, activeFilterCount > 0 && s.filterBtnActive]}
          /* cập nhật qua setFilterSheetOpen. E03943. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setFilterSheetOpen(true)}
        >
          <Feather
            name="sliders"
            size={16}
            color={activeFilterCount > 0 ? '#FFFFFF' : c.forestInk}
          />
          {activeFilterCount > 0 ? (
            <Text style={s.filterBadge}>{activeFilterCount}</Text>
          ) : null}
        </AnimatedPressable>
      </View>

      {notice ? (
        <View style={s.noticeBanner}>
          <Feather name="check-circle" size={15} color={c.primary} />
          <Text style={s.noticeText}>{notice}</Text>
        </View>
      ) : null}
    </View>
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «item.overdue», «item.kind === 'UTILITIES'», «isDraft».
   * Nhận «{ item }: { item: BillingBill }» từ bên gọi.
   * Điểm gọi chính gồm «statusBadgeStyle», «formatBillCode», «formatBillingMonthShort», «formatIsoDateShort», «formatBillMoney», «vndValue».
   * Trả về cây giao diện cho React render.
   */
  const renderBillCard = ({ item }: { item: BillingBill }) => {
    const pill = statusBadgeStyle(item.status);
    const isDraft = item.status === 'DRAFT';

    return (
      <AnimatedPressable
        scaleTo={0.99}
        accessibilityRole="button"
        accessibilityLabel={`Phiếu ${formatBillCode(item.id)}, phòng ${item.roomNumber}`}
        style={[s.billCard, item.overdue && s.billCardOverdue]}
        /* onPress của AnimatedPressable chuyển tới router.push, String. E03944. */ onPress={() =>
          router.push({
            pathname: '/host/bill-detail',
            params: { id: String(item.id) },
          })
        }
      >
        <View style={s.rowBetween}>
          <Text style={s.cardRoomTitle} numberOfLines={1}>
            Phòng {item.roomNumber} — Phiếu {formatBillCode(item.id)}
          </Text>
          <Feather name="chevron-right" size={18} color={c.textMuted} />
        </View>

        <View style={s.badgesRow}>
          <View style={[s.badge, { backgroundColor: pill.bg }]}>
            <Text style={[s.badgeText, { color: pill.fg }]}>
              {BILL_STATUS_LABELS[item.status] || item.status}
            </Text>
          </View>
          {item.overdue ? (
            <View style={[s.badge, { backgroundColor: '#FEE2E2' }]}>
              <Feather name="alert-circle" size={11} color="#991B1B" />
              <Text style={[s.badgeText, { color: '#991B1B' }]}>Quá hạn</Text>
            </View>
          ) : null}
          {item.kind === 'UTILITIES' ? (
            <View style={[s.badge, { backgroundColor: '#E0F2FE' }]}>
              <Text style={[s.badgeText, { color: '#0369A1' }]}>Điện nước bổ sung</Text>
            </View>
          ) : null}
        </View>

        <View style={s.metaLine}>
          <Text style={s.metaText}>
            {item.tenantName || 'Chưa có tên'} · Kỳ {formatBillingMonthShort(item.month)} · Hạn{' '}
            <Text style={item.overdue ? { color: c.error, fontWeight: '700' } : undefined}>
              {formatIsoDateShort(item.dueDate)}
            </Text>
          </Text>
        </View>

        <View style={s.moneyGrid}>
          <View style={s.moneyCell}>
            <Text style={s.moneyLbl}>Tổng thu</Text>
            <Text style={s.moneyVal}>{formatBillMoney(item.totalAmount)}</Text>
          </View>
          <View style={s.moneyCell}>
            <Text style={s.moneyLbl}>Đã thu</Text>
            <Text style={[s.moneyVal, { color: '#15803D' }]}>
              {isDraft ? '0đ' : formatBillMoney(item.paidAmount)}
            </Text>
          </View>
          <View style={[s.moneyCell, { alignItems: 'flex-end' }]}>
            <Text style={s.moneyLbl}>Còn thiếu</Text>
            <Text
              style={[
                s.moneyVal,
                { color: !isDraft && vndValue(item.outstanding) > 0n ? c.primary : c.forestInk },
              ]}
            >
              {isDraft ? 'Bản nháp' : formatBillMoney(item.outstanding)}
            </Text>
          </View>
        </View>
      </AnimatedPressable>
    );
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «item.mainBillId», «item.utilityBillId», «!mainBill».
   * Nhận «{ item }: { item: BillingCandidate }» từ bên gọi.
   * Điểm gọi chính gồm «candidateUtilitiesTotal», «candidateNeedsSupplementalUtilities», «bills.find», «Boolean», «describeCycle», «formatIsoDateShort».
   * Trả về cây giao diện cho React render.
   */
  const renderCandidateCard = ({ item }: { item: BillingCandidate }) => {
    const utilSum = candidateUtilitiesTotal(item);
    const canCreateSupplemental = candidateNeedsSupplementalUtilities(item);
    const mainBill = item.mainBillId ? bills.find(b => b.id === item.mainBillId) || null : null;
    const utilBill = item.utilityBillId
      ? bills.find(b => b.id === item.utilityBillId) || null
      : null;
    const cov = !mainBill ? item.coveringBill || null : null;
    const isPrepaidOnly = !mainBill && item.monthlyBillingStatus === 'PREPAID';
    const isServiceOnlyPrepaid = !mainBill && Boolean(item.canCreateServiceOnlyBill && item.rentPrepaid);

    return (
      <View style={s.billCard}>
        <View style={s.rowBetween}>
          <Text style={s.cardRoomTitle}>
            Phòng {item.roomNumber}
            {item.floor ? ` · ${item.floor}` : ''}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            {isPrepaidOnly ? (
              <View style={[s.badge, { backgroundColor: '#DCFCE7' }]}>
                <Text style={[s.badgeText, { color: '#166534' }]}>Đã đóng trước</Text>
              </View>
            ) : null}
            <View style={[s.badge, { backgroundColor: c.softMint }]}>
              <Text style={[s.badgeText, { color: c.primary }]}>
                {describeCycle(item.schedule?.cycleMonths)}
              </Text>
            </View>
          </View>
        </View>

        <Text style={s.metaText}>
          Người thuê: <Text style={{ fontWeight: '600', color: c.forestInk }}>{item.tenantName || '—'}</Text>
          {item.billingPeriodStart && item.billingPeriodEnd
            ? ` · Kỳ ${formatIsoDateShort(item.billingPeriodStart)} – ${formatIsoDateShort(item.billingPeriodEnd)}`
            : ` · Bắt đầu ${formatIsoDateShort(item.startDate)}`}
        </Text>

        {item.issue ? (
          <Text style={{ fontSize: 12.5, color: c.error, fontWeight: '600' }}>{item.issue}</Text>
        ) : (
          <View style={s.candMetrics}>
            {cov && !isServiceOnlyPrepaid ? (
              <>
                <Text style={s.candMetricLine}>
                  Hóa đơn gốc {formatBillCode(cov.id)} (Kỳ {formatBillingMonthShort(cov.month)}):{' '}
                  <Text style={[s.candMetricBold, { color: isPrepaidOnly ? '#15803D' : '#92400E' }]}>
                    {isPrepaidOnly
                      ? `Đã đóng đủ ${formatBillMoney(cov.paidAmount)}`
                      : `Đã đóng ${formatBillMoney(cov.paidAmount)} · Còn nợ ${formatBillMoney(cov.outstanding)}`}
                  </Text>
                </Text>
                <Text style={s.candMetricLine}>
                  Đã TT đến:{' '}
                  <Text style={s.candMetricBold}>
                    {item.paidThroughDate ? formatIsoDateShort(item.paidThroughDate) : 'Chưa hoàn tất'}
                  </Text>
                  {' · '}Kỳ tới:{' '}
                  <Text style={s.candMetricBold}>
                    {item.nextBillingDate ? formatIsoDateShort(item.nextBillingDate) : 'Hết HĐ'}
                  </Text>
                </Text>
              </>
            ) : (
              <Text style={s.candMetricLine}>
                Tiền phòng kỳ này:{' '}
                <Text style={s.candMetricBold}>
                  {item.rent
                    ? formatBillMoney(item.rent.amount)
                    : item.deferredToNextMonth
                      ? 'Gộp sang tháng sau cùng dịch vụ và nước tính theo người hoặc phòng'
                    : isServiceOnlyPrepaid
                      ? `Đã đóng trước đến ${formatIsoDateShort(item.paidThroughDate)} (có dịch vụ đến hạn)`
                      : 'Chưa đến kỳ thu'}
                </Text>
              </Text>
            )}
            <Text style={s.candMetricLine}>
              Điện nước:{' '}
              <Text style={[s.candMetricBold, item.utilities && { color: c.primary }]}>
                {item.utilities
                  ? `Đã chốt ${formatBillMoney(utilSum)}${item.utilitiesAlreadyBilled ? ' (Đã lên phiếu)' : ''}`
                  : 'Chưa chốt chỉ số'}
              </Text>
            </Text>
          </View>
        )}

        {/* Only valid contextual actions */}
        {!item.issue ? (
          <View style={s.candActions}>
            <AnimatedPressable
              scaleTo={0.97}
              style={s.candGhostBtn}
              /* hiển thị phụ thuộc nhánh của !item.issue · cập nhật qua setSheetError, setScheduleCandidate. E03945. */ onPress={() => {
                setSheetError(null);
                setScheduleCandidate(item);
              }}
            >
              <Feather name="calendar" size={13} color={c.forestInk} />
              <Text style={s.candGhostText}>Chu kỳ thu</Text>
            </AnimatedPressable>

            {item.mainBillId && mainBill ? (
              <AnimatedPressable
                scaleTo={0.97}
                style={s.candGhostBtn}
                /* hiển thị phụ thuộc nhánh của item.mainBillId && mainBill · cập nhật qua setSheetError, setDraftModal. E03946. */ onPress={() => {
                  if (mainBill.status === 'DRAFT') {
                    setSheetError(null);
                    setDraftModal({ candidate: item, kind: 'MAIN', bill: mainBill });
                  } else {
                    router.push({
                      pathname: '/host/bill-detail',
                      params: { id: String(mainBill.id) },
                    });
                  }
                }}
              >
                <Text style={s.candGhostText}>
                  {mainBill.status === 'DRAFT' ? 'Sửa nháp chính' : 'Xem phiếu chính'}
                </Text>
              </AnimatedPressable>
            ) : cov && !isServiceOnlyPrepaid ? (
              <AnimatedPressable
                scaleTo={0.97}
                style={s.candGhostBtn}
                /* hiển thị phụ thuộc nhánh của cov && !isServiceOnlyPrepaid. E03947. */ onPress={() =>
                  router.push({
                    pathname: '/host/bill-detail',
                    params: { id: String(cov.id) },
                  })
                }
              >
                <Text style={s.candGhostText}>Xem hóa đơn gốc</Text>
              </AnimatedPressable>
            ) : item.deferredToNextMonth ? null : (
              <AnimatedPressable
                scaleTo={0.97}
                style={s.candPrimaryBtn}
                /* hiển thị phụ thuộc nhánh của cov && !isServiceOnlyPrepaid · cập nhật qua setSheetError, setDraftModal. E03948. */ onPress={() => {
                  setSheetError(null);
                  setDraftModal({ candidate: item, kind: 'MAIN', bill: null });
                }}
              >
                <Text style={s.candPrimaryText}>
                  {isServiceOnlyPrepaid ? 'Lập HĐ dịch vụ' : 'Lập phiếu chính'}
                </Text>
              </AnimatedPressable>
            )}

            {canCreateSupplemental ? (
              <AnimatedPressable
                scaleTo={0.97}
                style={s.candPrimaryBtn}
                /* hiển thị phụ thuộc nhánh của canCreateSupplemental · cập nhật qua setSheetError, setDraftModal. E03949. */ onPress={() => {
                  setSheetError(null);
                  setDraftModal({ candidate: item, kind: 'UTILITIES', bill: null });
                }}
              >
                <Text style={s.candPrimaryText}>Lập phiếu điện nước</Text>
              </AnimatedPressable>
            ) : utilBill ? (
              <AnimatedPressable
                scaleTo={0.97}
                style={s.candGhostBtn}
                /* hiển thị phụ thuộc nhánh của utilBill. E03950. */ onPress={() =>
                  router.push({
                    pathname: '/host/bill-detail',
                    params: { id: String(utilBill.id) },
                  })
                }
              >
                <Text style={s.candGhostText}>Xem phiếu ĐN</Text>
              </AnimatedPressable>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom', 'left', 'right']}>
      {/* Header */}
      <View style={s.header}>
        <AnimatedPressable
          accessibilityLabel="Quay lại"
          style={s.iconBtn}
          /* onPress của AnimatedPressable chuyển tới router.canGoBack, router.back, router.replace. E03951. */ onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace('/home');
          }}
        >
          <Feather name="arrow-left" size={20} color={c.forestInk} />
        </AnimatedPressable>

        <View style={s.headerCenter}>
          <Text style={s.headerTitle} numberOfLines={1}>
            Hóa đơn &amp; công nợ
          </Text>
          <Text style={s.headerSub} numberOfLines={1}>
            {formatUtilityMonth(month)}
            {property?.name ? ` · ${property.name}` : ''}
          </Text>
        </View>

        <AnimatedPressable
          accessibilityLabel="Mở menu thao tác hóa đơn"
          style={s.iconBtn}
          /* cập nhật qua setMenuOpen. E03952. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMenuOpen(true)}
        >
          <Feather name="more-horizontal" size={20} color={c.forestInk} />
        </AnimatedPressable>
      </View>

      {!host.allowed ? (
        <View style={s.centerWrap}>
          <View style={s.emptyCard}>
            <Feather name="lock" size={28} color={c.textSecondary} />
            <Text style={s.emptyTitle}>Bạn không có quyền truy cập</Text>
            <PrimaryButton title="Quay lại" /* «Quay lại» · hiển thị phụ thuộc nhánh của !host.allowed. E03953. */ onPress={() => router.back()} />
          </View>
        </View>
      ) : !propertyId ? (
        <View style={s.centerWrap}>
          <View style={s.emptyCard}>
            <Feather name="home" size={28} color={c.primary} />
            <Text style={s.emptyTitle}>Chưa có nhà trọ để quản lý công nợ</Text>
            <PrimaryButton title="Về danh sách nhà trọ" /* «Về danh sách nhà trọ» · hiển thị phụ thuộc nhánh của !propertyId. E03954. */ onPress={() => router.replace('/home')} />
          </View>
        </View>
      ) : loading && !ledger ? (
        <ContentLoading message="Đang tải hóa đơn & công nợ..." />
      ) : loadError && !ledger ? (
        <View style={s.centerWrap}>
          <View style={s.emptyCard}>
            <InlineError message={loadError} />
            <PrimaryButton title="Thử tải lại" /* «Thử tải lại» · hiển thị phụ thuộc nhánh của loadError && !ledger · xét !host.allowed || !propertyId · cập nhật qua setRefreshing, setLoading, setLoadError. E03955 → H03993. */ onPress={() => void loadLedger(false)} />
          </View>
        </View>
      ) : tab === 'bills' ? (
        <FlatList
          data={filteredBills}
          keyExtractor={item => `bill-${item.id}`}
          ListHeaderComponent={listHeader}
          renderItem={renderBillCard}
          contentContainerStyle={s.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              /* hiển thị phụ thuộc nhánh của tab === 'bills' · xét !host.allowed || !propertyId · cập nhật qua setRefreshing, setLoading, setLoadError. E03956 → H03993. */ onRefresh={() => void loadLedger(true)}
              tintColor={c.primary}
              colors={[c.primary]}
            />
          }
          ListEmptyComponent={
            <View style={s.emptyCard}>
              <Feather name="file-text" size={26} color={c.primary} />
              <Text style={s.emptyTitle}>Chưa có hóa đơn phù hợp</Text>
              <Text style={s.emptyDesc}>
                Chuyển sang tab &quot;Cần lập hóa đơn&quot; để tạo hóa đơn mới hoặc đặt lại bộ lọc.
              </Text>
              {activeFilterCount > 0 || search ? (
                <PrimaryButton
                  title="Đặt lại bộ lọc"
                  /* «Đặt lại bộ lọc» · hiển thị phụ thuộc nhánh của activeFilterCount > 0 || search · cập nhật qua setSearch, setFilters. E03957. */ onPress={() => {
                    setSearch('');
                    setFilters({ status: 'ALL', roomId: null });
                  }}
                />
              ) : null}
            </View>
          }
        />
      ) : (
        <FlatList
          data={filteredCandidates}
          keyExtractor={item => `cand-${item.tenancyKey}`}
          ListHeaderComponent={listHeader}
          renderItem={renderCandidateCard}
          contentContainerStyle={s.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              /* hiển thị phụ thuộc nhánh của tab === 'bills' · xét !host.allowed || !propertyId · cập nhật qua setRefreshing, setLoading, setLoadError. E03958 → H03993. */ onRefresh={() => void loadLedger(true)}
              tintColor={c.primary}
              colors={[c.primary]}
            />
          }
          ListEmptyComponent={
            <View style={s.emptyCard}>
              <Feather name="check-circle" size={26} color={c.primary} />
              <Text style={s.emptyTitle}>Không có đợt thuê nào cần lập phiếu</Text>
              <Text style={s.emptyDesc}>
                Các phòng có đợt thuê đang hoạt động trong kỳ sẽ xuất hiện tại đây.
              </Text>
            </View>
          }
        />
      )}

      {/* Sheets */}
      <UtilityMonthPickerSheet
        visible={monthPickerOpen}
        selectedMonth={month}
        /* cập nhật qua setMonthPickerOpen. E03959. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setMonthPickerOpen(false)}
        /* cập nhật qua setLedger, setMonth. E03960. */ onSelect={next => {
          if (next !== month) {
            setLedger(null);
            setMonth(next);
          }
        }}
      />

      <BillingFilterSheet
        visible={filterSheetOpen}
        value={filters}
        rooms={roomOptions}
        earlierCount={earlierDebt.length}
        /* cập nhật qua setFilterSheetOpen. E03961. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setFilterSheetOpen(false)}
        /* cập nhật qua setFilters. E03962. Setter cục bộ, xem effect khi giá trị đổi. */ onApply={setFilters}
      />

      {propertyId ? (
        <>
          <BillingDraftSheet
            visible={Boolean(draftModal)}
            propertyId={propertyId}
            propertyName={property?.name || ''}
            month={month}
            candidate={draftModal?.candidate || null}
            kind={draftModal?.kind || 'MAIN'}
            bill={draftModal?.bill || null}
            busy={sheetBusy}
            error={sheetError}
            /* hiển thị phụ thuộc nhánh của propertyId · cập nhật qua setDraftModal. E03963. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDraftModal(null)}
            /* hiển thị phụ thuộc nhánh của propertyId · xét actionLockRef.current · cập nhật qua setSheetBusy, setSheetError, setDraftModal. E03964 → H04005. */ onSaveDraft={payload => {
              void handleSaveDraft(payload);
            }}
            /* hiển thị phụ thuộc nhánh của propertyId · xét actionLockRef.current · cập nhật qua setSheetBusy, setSheetError, setDraftModal. E03965 → H04006. */ onSaveAndIssue={payload => {
              void handleSaveAndIssue(payload);
            }}
          />

          <BillingScheduleSheet
            visible={Boolean(scheduleCandidate)}
            propertyId={propertyId}
            month={month}
            candidate={scheduleCandidate}
            busy={sheetBusy}
            error={sheetError}
            /* hiển thị phụ thuộc nhánh của propertyId · cập nhật qua setScheduleCandidate. E03966. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setScheduleCandidate(null)}
            /* hiển thị phụ thuộc nhánh của propertyId · xét actionLockRef.current · cập nhật qua setSheetBusy, setSheetError, setLedger. E03967 → H04007. */ onSave={payload => {
              void handleSaveSchedule(payload);
            }}
          />
        </>
      ) : null}

      {/* Overflow Menu Sheet (Export CSV, Utilities, Earlier Debt) */}
      {menuOpen ? (
        <Modal
          transparent
          animationType={reducedMotion ? 'none' : 'fade'}
          /* hiển thị phụ thuộc nhánh của menuOpen · cập nhật qua setMenuOpen. E03968. Setter cục bộ, xem effect khi giá trị đổi. */ onRequestClose={() => setMenuOpen(false)}
        >
          <View style={s.menuBackdrop}>
            <Pressable style={StyleSheet.absoluteFill} /* hiển thị phụ thuộc nhánh của menuOpen · cập nhật qua setMenuOpen. E03969. Setter cục bộ, xem effect khi giá trị đổi. */ onPress={() => setMenuOpen(false)} />
            <SafeAreaView edges={['bottom', 'left', 'right']} style={s.menuSheet}>
              <View style={s.handle} />
              <Text style={s.menuHeading}>Thao tác quản lý thu tiền</Text>

              <AnimatedPressable
                scaleTo={0.98}
                style={s.menuItem}
                /* hiển thị phụ thuộc nhánh của menuOpen · cập nhật qua setMenuOpen, setNotice. E03970 → H04008. */ onPress={() => {
                  setMenuOpen(false);
                  void handleExportCsv();
                }}
              >
                <Feather name="download" size={17} color={c.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={s.menuItemTitle}>Xuất báo cáo hóa đơn (CSV)</Text>
                  <Text style={s.menuItemSub}>
                    Xuất {filteredBills.length} hóa đơn trong phạm vi đang xem
                  </Text>
                </View>
              </AnimatedPressable>

              <AnimatedPressable
                scaleTo={0.98}
                style={s.menuItem}
                /* hiển thị phụ thuộc nhánh của menuOpen · cập nhật qua setMenuOpen, setTab, setFilters. E03971. */ onPress={() => {
                  setMenuOpen(false);
                  setTab('bills');
                  setFilters(prev => ({ ...prev, status: 'EARLIER' }));
                }}
              >
                <Feather name="clock" size={17} color="#B45309" />
                <View style={{ flex: 1 }}>
                  <Text style={s.menuItemTitle}>
                    Xem công nợ kỳ trước ({earlierDebt.length})
                  </Text>
                  <Text style={s.menuItemSub}>Các phiếu còn thiếu từ các tháng trước</Text>
                </View>
              </AnimatedPressable>

              <AnimatedPressable
                scaleTo={0.98}
                style={s.menuItem}
                /* hiển thị phụ thuộc nhánh của menuOpen · cập nhật qua setMenuOpen. E03972. */ onPress={() => {
                  setMenuOpen(false);
                  router.push('/host/payment-settings' as Href);
                }}
              >
                <Feather name="credit-card" size={17} color={c.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={s.menuItemTitle}>Thiết lập thanh toán</Text>
                  <Text style={s.menuItemSub}>Quản lý tài khoản ngân hàng nhận tiền VietQR</Text>
                </View>
              </AnimatedPressable>

              <AnimatedPressable
                scaleTo={0.98}
                style={s.menuItem}
                /* hiển thị phụ thuộc nhánh của menuOpen · cập nhật qua setMenuOpen. E03973. */ onPress={() => {
                  setMenuOpen(false);
                  if (propertyId) {
                    router.push({
                      pathname: '/host/utilities',
                      params: { propertyId: String(propertyId), month },
                    });
                  }
                }}
              >
                <Feather name="zap" size={17} color={c.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={s.menuItemTitle}>Mở màn Ghi điện nước</Text>
                  <Text style={s.menuItemSub}>Chốt chỉ số điện nước cho kỳ {formatBillingMonthShort(month)}</Text>
                </View>
              </AnimatedPressable>
            </SafeAreaView>
          </View>
        </Modal>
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
  headerSections: {
    gap: 11,
    marginBottom: 12,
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
  financeCard: {
    backgroundColor: c.primaryDark,
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  financeEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: 'rgba(255,255,255,0.78)',
  },
  financePctText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DDECE6',
  },
  overdueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: authRadius.round,
    backgroundColor: 'rgba(220, 38, 38, 0.85)',
  },
  overdueChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  financeHeroAmount: {
    fontSize: 27,
    fontWeight: '800',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#7EE2CE',
  },
  financeGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 6,
  },
  financeSep: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginHorizontal: 12,
  },
  financeSubLbl: {
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.75)',
  },
  financeSubVal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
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
  filterBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: c.softMint,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: c.forestInk,
  },
  billCard: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    padding: 14,
    gap: 8,
  },
  billCardOverdue: {
    borderColor: '#FCA5A5',
  },
  cardRoomTitle: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: authRadius.round,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13,
    color: c.textSecondary,
  },
  moneyGrid: {
    flexDirection: 'row',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: c.border,
  },
  moneyCell: {
    flex: 1,
    gap: 2,
  },
  moneyLbl: {
    fontSize: 11.5,
    color: c.textMuted,
  },
  moneyVal: {
    fontSize: 13.5,
    fontWeight: '700',
    color: c.forestInk,
    fontVariant: ['tabular-nums'],
  },
  candMetrics: {
    gap: 4,
    paddingTop: 4,
  },
  candMetricLine: {
    fontSize: 13,
    color: c.textSecondary,
  },
  candMetricBold: {
    fontWeight: '700',
    color: c.forestInk,
  },
  candActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 6,
  },
  candGhostBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  candGhostText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.forestInk,
  },
  candPrimaryBtn: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 10,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  candPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  centerWrap: {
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
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 45, 41, 0.45)',
    justifyContent: 'flex-end',
  },
  menuSheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    gap: 10,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: c.border,
    alignSelf: 'center',
    marginBottom: 4,
  },
  menuHeading: {
    fontSize: 16.5,
    fontWeight: '700',
    color: c.forestInk,
    marginBottom: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.background,
  },
  menuItemTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
  },
  menuItemSub: {
    fontSize: 12.5,
    color: c.textSecondary,
  },
});
