import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, ChevronDown, Landmark, RefreshCw, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import { AnimatePresence } from '../motion/MotionUI.jsx';
import BankLogo from './BankLogo.jsx';
import { filterBanks, splitPopularBanks } from './bank-account-helpers.js';

export default function BankCombobox({
  banks = [],
  loading = false,
  error = '',
  value = '',
  onChange,
  onRetry,
  invalid = false,
  disabled = false,
  describedBy,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);

  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);
  const listboxId = useId();
  const reduceMotion = useShouldReduceMotion();

  const selectedBank = useMemo(
    () => banks.find(b => String(b.bin) === String(value)) || null,
    [banks, value]
  );

  const filtered = useMemo(() => filterBanks(banks, query), [banks, query]);
  const isSearching = query.trim().length > 0;

  const { popular, others } = useMemo(
    () => (isSearching ? { popular: [], others: filtered } : splitPopularBanks(filtered)),
    [filtered, isSearching]
  );

  const flatOptions = useMemo(() => [...popular, ...others], [popular, others]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = event => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      searchRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-option-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const openDropdown = () => {
    if (disabled) return;
    setOpen(true);
    const currentIdx = flatOptions.findIndex(b => String(b.bin) === String(value));
    setActiveIndex(currentIdx >= 0 ? currentIdx : flatOptions.length > 0 ? 0 : -1);
  };

  const closeDropdown = ({ restoreFocus = false } = {}) => {
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
    }
  };

  const selectBank = bank => {
    onChange?.(bank.bin);
    closeDropdown({ restoreFocus: true });
  };

  const handleKeyDown = event => {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDropdown();
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeDropdown({ restoreFocus: true });
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (flatOptions.length === 0) return;
      setActiveIndex(prev => (prev + 1) % flatOptions.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (flatOptions.length === 0) return;
      setActiveIndex(prev => (prev <= 0 ? flatOptions.length - 1 : prev - 1));
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      if (flatOptions.length > 0) setActiveIndex(0);
      return;
    }
    if (event.key === 'End') {
      event.preventDefault();
      if (flatOptions.length > 0) setActiveIndex(flatOptions.length - 1);
      return;
    }
    if (event.key === 'Enter' && activeIndex >= 0 && flatOptions[activeIndex]) {
      event.preventDefault();
      selectBank(flatOptions[activeIndex]);
    }
  };

  const renderOption = (bank, idx) => {
    const isSelected = String(bank.bin) === String(value);
    const isActive = idx === activeIndex;
    return (
      <button
        key={bank.bin}
        type="button"
        role="option"
        id={`${listboxId}-opt-${bank.bin}`}
        data-option-index={idx}
        aria-selected={isSelected}
        className={`bad-combo-option ${isSelected ? 'is-selected' : ''} ${isActive ? 'is-active' : ''}`}
        onMouseEnter={() => setActiveIndex(idx)}
        onClick={() => selectBank(bank)}
      >
        <BankLogo logoUrl={bank.logoUrl} shortName={bank.shortName} bankCode={bank.bankCode} size="sm" />
        <span className="bad-combo-option-text">
          <span className="bad-combo-option-title">
            <strong>{bank.shortName}</strong>
            <span className="bad-combo-option-code">{bank.bankCode}</span>
          </span>
          <span className="bad-combo-option-sub">
            {bank.name} · BIN {bank.bin}
          </span>
        </span>
        {isSelected && <Check size={16} className="bad-combo-check" aria-hidden="true" />}
      </button>
    );
  };

  return (
    <div ref={rootRef} className="bad-combo" onKeyDown={handleKeyDown} data-combobox-open={open ? 'true' : 'false'}>
      <button
        ref={triggerRef}
        type="button"
        id="bankComboboxTrigger"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        className={`bad-combo-trigger ${open ? 'is-open' : ''} ${invalid ? 'is-invalid' : ''}`}
        onClick={() => (open ? closeDropdown() : openDropdown())}
      >
        {selectedBank ? (
          <span className="bad-combo-selected">
            <BankLogo
              logoUrl={selectedBank.logoUrl}
              shortName={selectedBank.shortName}
              bankCode={selectedBank.bankCode}
              size="sm"
            />
            <span className="bad-combo-selected-copy">
              <strong>{selectedBank.shortName}</strong>
              <small>
                {selectedBank.bankCode} · BIN {selectedBank.bin}
              </small>
            </span>
          </span>
        ) : (
          <span className="bad-combo-placeholder">
            <Landmark size={17} aria-hidden="true" />
            <span>Chọn ngân hàng</span>
          </span>
        )}
        <ChevronDown
          size={17}
          className={`bad-combo-chevron ${open ? 'is-rotated' : ''}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="bad-combo-popover"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bad-combo-search-wrap">
              <Search size={15} className="bad-combo-search-ico" aria-hidden="true" />
              <input
                ref={searchRef}
                type="text"
                className="bad-combo-search"
                placeholder="Tìm tên ngân hàng, mã (VCB, MB...) hoặc BIN..."
                aria-label="Tìm kiếm ngân hàng"
                aria-activedescendant={
                  activeIndex >= 0 && flatOptions[activeIndex]
                    ? `${listboxId}-opt-${flatOptions[activeIndex].bin}`
                    : undefined
                }
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
              />
              {query && (
                <button
                  type="button"
                  className="bad-combo-clear"
                  aria-label="Xóa từ khóa tìm kiếm"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    searchRef.current?.focus();
                  }}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            <div ref={listRef} id={listboxId} role="listbox" aria-label="Danh sách ngân hàng" className="bad-combo-list">
              {loading && banks.length === 0 ? (
                <div className="bad-combo-skeletons" role="status" aria-label="Đang tải danh sách ngân hàng">
                  {[1, 2, 3, 4].map(n => (
                    <div key={n} className="bad-skel-row" />
                  ))}
                </div>
              ) : error && banks.length === 0 ? (
                <div className="bad-combo-state is-error" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  <p>{error}</p>
                  {onRetry && (
                    <button type="button" className="bad-btn bad-btn-secondary bad-btn-sm" onClick={onRetry}>
                      <RefreshCw size={13} aria-hidden="true" />
                      <span>Thử lại</span>
                    </button>
                  )}
                </div>
              ) : flatOptions.length === 0 ? (
                <div className="bad-combo-state" role="status">
                  <Landmark size={18} aria-hidden="true" />
                  <p>Không tìm thấy ngân hàng khớp với &ldquo;{query}&rdquo;.</p>
                </div>
              ) : (
                <>
                  {popular.length > 0 && (
                    <div className="bad-combo-group" role="group" aria-label="Ngân hàng phổ biến">
                      <div className="bad-combo-group-label">Ngân hàng phổ biến</div>
                      {popular.map((bank, idx) => renderOption(bank, idx))}
                    </div>
                  )}
                  {others.length > 0 && (
                    <div
                      className="bad-combo-group"
                      role="group"
                      aria-label={isSearching ? 'Kết quả tìm kiếm' : 'Tất cả ngân hàng'}
                    >
                      {!isSearching && popular.length > 0 && (
                        <div className="bad-combo-group-label">Tất cả ngân hàng ({others.length})</div>
                      )}
                      {others.map((bank, idx) => renderOption(bank, popular.length + idx))}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
