/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp trạng thái và thao tác dùng chung cho «tro-may-context».
 * Phụ thuộc nội bộ gồm «auth-context.tsx».
 * Được tham chiếu từ «explore.tsx», «_layout.tsx», «tenant-home.tsx», «tro-may-bottom-sheet.tsx», «tro-may-floating-assistant.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «TroMayContextValue», «TroMayProvider», «setDraftDescription», «openSheet», «closeSheet», «collapseLabel», «notifyScroll».
 * tro-may-context.tsx · F01128 · docs/modules/M04.md.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './auth-context';

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
interface TroMayContextValue {
  isOpen: boolean;
  draftDescription: string;
  labelExpanded: boolean;
  suppressedCount: number;
  extraBottomOffset: number;
  openSheet: (initialDraft?: string) => void;
  closeSheet: () => void;
  setDraftDescription: (value: string) => void;
  collapseLabel: () => void;
  notifyScroll: () => void;
  registerSuppression: () => () => void;
  setExtraBottomOffset: (offset: number) => void;
}

const TroMayContext = createContext<TroMayContextValue | null>(null);

const LABEL_AUTO_COLLAPSE_MS = 5000;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user», «!labelExpanded», «draftState.ownerKey === ownerKey».
 * Nhận «{ children }: { children: ReactNode }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [labelExpanded]», «useCallback [ownerKey]», «useCallback []».
 * Điểm gọi chính gồm «useAuth», «useState», «initialDraft.trim».
 * Các lời gọi cập nhật gồm «setTimeout», «setLabelExpanded», «setDraftState», «setIsOpen», «setSuppressedCount».
 * Trả về cây giao diện cho React render.
 */
export function TroMayProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const ownerKey = user ? `u:${user.userId}` : 'guest';

  /* Trạng thái «isOpen» được cập nhật qua «setIsOpen» trong «TroMayProvider». */
  const [isOpen, setIsOpen] = useState(false);
  /* Trạng thái «draftState» được cập nhật qua «setDraftState» trong «TroMayProvider». */
  const [draftState, setDraftState] = useState<{ ownerKey: string; value: string }>({
    ownerKey,
    value: '',
  });
  /* Trạng thái «labelExpanded» được cập nhật qua «setLabelExpanded» trong «TroMayProvider». */
  const [labelExpanded, setLabelExpanded] = useState(true);
  /* Trạng thái «suppressedCount» được cập nhật qua «setSuppressedCount» trong «TroMayProvider». */
  const [suppressedCount, setSuppressedCount] = useState(0);
  /* Trạng thái «extraBottomOffset» được cập nhật qua «setExtraBottomOffset». */
  const [extraBottomOffset, setExtraBottomOffset] = useState(0);

  // Auto-collapse "Hỏi Trọ Mây" pill once after ~5s so it stays calm and never loops on tab switches
  /* Hiệu ứng liên quan đến «setTimeout», «setLabelExpanded», «clearTimeout» khi phụ thuộc thay đổi, gồm «labelExpanded». Hàm trả về phụ trách dọn dẹp. K05126 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    if (!labelExpanded) return;
    const timer = setTimeout(() => {
      setLabelExpanded(false);
    }, LABEL_AUTO_COLLAPSE_MS);
    return () => clearTimeout(timer);
  }, [labelExpanded]);

  const draftDescription = draftState.ownerKey === ownerKey ? draftState.value : '';

  /* Giữ tham chiếu hàm «setDraftDescription» khi phụ thuộc thay đổi, gồm «ownerKey». */
  /*
   * Đồng bộ hoặc cập nhật «setDraftDescription» trong phạm vi «tro-may-context.tsx».
   * Nhận «value: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDraftState».
   */
  const setDraftDescription = useCallback(
    (value: string) => {
      setDraftState({ ownerKey, value });
    },
    [ownerKey]
  );

  /* Giữ tham chiếu hàm «openSheet» khi phụ thuộc thay đổi, gồm «ownerKey». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof initialDraft === 'string' && initialDraft.trim()».
   * Nhận «initialDraft?: string» từ bên gọi.
   * Điểm gọi chính gồm «initialDraft.trim».
   * Các lời gọi cập nhật gồm «setDraftState», «setLabelExpanded», «setIsOpen».
   */
  const openSheet = useCallback(
    (initialDraft?: string) => {
      if (typeof initialDraft === 'string' && initialDraft.trim()) {
        setDraftState({ ownerKey, value: initialDraft });
      }
      setLabelExpanded(false);
      setIsOpen(true);
    },
    [ownerKey]
  );

  /* Giữ tham chiếu hàm «closeSheet» với danh sách phụ thuộc rỗng. */
  /*
   * Gỡ hoặc kết thúc «closeSheet» trong phạm vi bảng tính.
   * Các lời gọi cập nhật gồm «setIsOpen».
   */
  const closeSheet = useCallback(() => {
    setIsOpen(false);
  }, []);

  /* Giữ tham chiếu hàm «collapseLabel» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý «collapseLabel» trong phạm vi «tro-may-context.tsx».
   * Các lời gọi cập nhật gồm «setLabelExpanded».
   */
  const collapseLabel = useCallback(() => {
    setLabelExpanded(false);
  }, []);

  /* Giữ tham chiếu hàm «notifyScroll» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev».
   * Các lời gọi cập nhật gồm «setLabelExpanded».
   */
  const notifyScroll = useCallback(() => {
    setLabelExpanded(prev => (prev ? false : prev));
  }, []);

  /* Giữ tham chiếu hàm «registerSuppression» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
  /*
   * Tạo hoặc ghi nhận «registerSuppression» trong phạm vi «tro-may-context.tsx».
   * Các lời gọi cập nhật gồm «setSuppressedCount».
   * Điểm gọi trong mã gồm «useTroMaySuppress».
   */
  const registerSuppression = useCallback(() => {
    setSuppressedCount(count => count + 1);
    return () => {
      setSuppressedCount(count => Math.max(0, count - 1));
    };
  }, []);

  /* Tính lại «value» khi phụ thuộc thay đổi, gồm «closeSheet», «collapseLabel», «draftDescription», «extraBottomOffset», «isOpen», «labelExpanded», «notifyScroll», «openSheet». */
  /* Xử lý «value» trong phạm vi «tro-may-context.tsx». */
  const value = useMemo<TroMayContextValue>(
    () => ({
      isOpen,
      draftDescription,
      labelExpanded,
      suppressedCount,
      extraBottomOffset,
      openSheet,
      closeSheet,
      setDraftDescription,
      collapseLabel,
      notifyScroll,
      registerSuppression,
      setExtraBottomOffset,
    }),
    [
      closeSheet,
      collapseLabel,
      draftDescription,
      extraBottomOffset,
      isOpen,
      labelExpanded,
      notifyScroll,
      openSheet,
      registerSuppression,
      setDraftDescription,
      suppressedCount,
    ]
  );

  return <TroMayContext.Provider value={value}>{children}</TroMayContext.Provider>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!ctx».
 * Điểm gọi chính gồm «useContext».
 * Xử lý lỗi qua «Error».
 * Điểm gọi trong mã gồm «useTroMaySuppress».
 * H05012 được tham chiếu từ ExploreScreen, HomeScreen.
 */
export function useTroMay(): TroMayContextValue {
  /* Nhận «ctx» từ «TroMayContext». */
  const ctx = useContext(TroMayContext);
  if (!ctx) throw new Error('useTroMay must be used inside TroMayProvider');
  return ctx;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!active».
 * Nhận «active: boolean» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [active, registerSuppression]».
 * Điểm gọi chính gồm «useTroMay», «registerSuppression».
 */
/**
 * Temporarily hides the floating Trọ Mây assistant while a modal, bottom sheet,
 * or conflicting map overlay is open on screen.
 */
export function useTroMaySuppress(active: boolean) {
  const { registerSuppression } = useTroMay();
  /* Hiệu ứng liên quan đến «registerSuppression» khi phụ thuộc thay đổi, gồm «active», «registerSuppression». */
  useEffect(() => {
    if (!active) return;
    return registerSuppression();
  }, [active, registerSuppression]);
}
