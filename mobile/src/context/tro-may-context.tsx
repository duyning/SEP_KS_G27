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

export function TroMayProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const ownerKey = user ? `u:${user.userId}` : 'guest';

  const [isOpen, setIsOpen] = useState(false);
  const [draftState, setDraftState] = useState<{ ownerKey: string; value: string }>({
    ownerKey,
    value: '',
  });
  const [labelExpanded, setLabelExpanded] = useState(true);
  const [suppressedCount, setSuppressedCount] = useState(0);
  const [extraBottomOffset, setExtraBottomOffset] = useState(0);

  // Auto-collapse "Hỏi Trọ Mây" pill once after ~5s so it stays calm and never loops on tab switches
  useEffect(() => {
    if (!labelExpanded) return;
    const timer = setTimeout(() => {
      setLabelExpanded(false);
    }, LABEL_AUTO_COLLAPSE_MS);
    return () => clearTimeout(timer);
  }, [labelExpanded]);

  const draftDescription = draftState.ownerKey === ownerKey ? draftState.value : '';

  const setDraftDescription = useCallback(
    (value: string) => {
      setDraftState({ ownerKey, value });
    },
    [ownerKey]
  );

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

  const closeSheet = useCallback(() => {
    setIsOpen(false);
  }, []);

  const collapseLabel = useCallback(() => {
    setLabelExpanded(false);
  }, []);

  const notifyScroll = useCallback(() => {
    setLabelExpanded(prev => (prev ? false : prev));
  }, []);

  const registerSuppression = useCallback(() => {
    setSuppressedCount(count => count + 1);
    return () => {
      setSuppressedCount(count => Math.max(0, count - 1));
    };
  }, []);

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

export function useTroMay(): TroMayContextValue {
  const ctx = useContext(TroMayContext);
  if (!ctx) throw new Error('useTroMay must be used inside TroMayProvider');
  return ctx;
}

/**
 * Temporarily hides the floating Trọ Mây assistant while a modal, bottom sheet,
 * or conflicting map overlay is open on screen.
 */
export function useTroMaySuppress(active: boolean) {
  const { registerSuppression } = useTroMay();
  useEffect(() => {
    if (!active) return;
    return registerSuppression();
  }, [active, registerSuppression]);
}
