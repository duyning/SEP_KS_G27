/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý ngân hàng.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «BankLogo.jsx», «bank-account-helpers.js».
 * Được tham chiếu từ «BankAccountDialog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankCombobox», «selectedBank», «filtered», «flatOptions», «onPointerDown», «openDropdown», «closeDropdown».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BankCombobox.jsx · F00359 · docs/modules/M02.md.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, ChevronDown, Landmark, RefreshCw, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import { AnimatePresence } from '../motion/MotionUI.jsx';
import BankLogo from './BankLogo.jsx';
import { filterBanks, splitPopularBanks } from './bank-account-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isSearching», «!open», «activeIndex < 0 || !listRef.current».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [banks, value]», «useMemo [banks, query]», «useMemo [filtered, isSearching]».
 * Điểm gọi chính gồm «useState», «useRef», «useId», «useShouldReduceMotion», «banks.find», «String».
 * Trả về cây giao diện cho React render.
 */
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
  /* Trạng thái «open» được cập nhật qua «setOpen». K01704 · Ban đầu false. true là đang mở, false là đang đóng. Nơi đặt lại gồm onPointerDown, openDropdown, closeDropdown. */
  const [open, setOpen] = useState(false);
  /* Trạng thái «query» · truy vấn được cập nhật qua «setQuery». K01705 · Nơi đặt lại gồm closeDropdown. */
  const [query, setQuery] = useState('');
  /* Trạng thái «activeIndex» được cập nhật qua «setActiveIndex». K01706 · Nơi đặt lại gồm openDropdown, closeDropdown, handleKeyDown. */
  const [activeIndex, setActiveIndex] = useState(-1);

  /* Giữ «rootRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const rootRef = useRef(null);
  /* Giữ «triggerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const triggerRef = useRef(null);
  /* Giữ «searchRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const searchRef = useRef(null);
  /* Giữ «listRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const listRef = useRef(null);
  const listboxId = useId();
  const reduceMotion = useShouldReduceMotion();

  /* Tính lại «selectedBank» khi phụ thuộc thay đổi, gồm «banks», «value». */
  /* Điểm gọi chính gồm «banks.find», «String». */
  const selectedBank = useMemo(
    () => banks.find(b => String(b.bin) === String(value)) || null,
    [banks, value]
  );

  /* Tính lại «filtered» khi phụ thuộc thay đổi, gồm «banks», «query». */
  /* Điểm gọi chính gồm «filterBanks». */
  const filtered = useMemo(() => filterBanks(banks, query), [banks, query]);
  const isSearching = query.trim().length > 0;

  /* Tính lại «splitPopularBanks» khi phụ thuộc thay đổi, gồm «filtered», «isSearching». */
  const { popular, others } = useMemo(
    () => (isSearching ? { popular: [], others: filtered } : splitPopularBanks(filtered)),
    [filtered, isSearching]
  );

  /* Tính lại «flatOptions» khi phụ thuộc thay đổi, gồm «popular», «others». */
  /* Xử lý «flatOptions» trong phạm vi ngân hàng. */
  const flatOptions = useMemo(() => [...popular, ...others], [popular, others]);

  /* Hiệu ứng liên quan đến «rootRef.current.contains», «setOpen», «document.addEventListener» khi phụ thuộc thay đổi, gồm «open». Hàm trả về phụ trách dọn dẹp. K01717 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!open) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «rootRef.current && !rootRef.current.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «rootRef.current.contains».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const onPointerDown = event => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  /* Hiệu ứng liên quan đến «requestAnimationFrame», «cancelAnimationFrame» khi phụ thuộc thay đổi, gồm «open». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      searchRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  /* Hiệu ứng liên quan đến «listRef.current.querySelector» khi phụ thuộc thay đổi, gồm «activeIndex». */
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const activeEl = listRef.current.querySelector(`[data-option-index="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «disabled», «currentIdx >= 0», «flatOptions.length > 0».
   * Điểm gọi chính gồm «flatOptions.findIndex», «String».
   * Các lời gọi cập nhật gồm «setOpen», «setActiveIndex».
   * Điểm gọi trong mã gồm «handleKeyDown».
   * H01499 nhận thao tác từ E01885.
   */
  const openDropdown = () => {
    if (disabled) return;
    setOpen(true);
    const currentIdx = flatOptions.findIndex(b => String(b.bin) === String(value));
    setActiveIndex(currentIdx >= 0 ? currentIdx : flatOptions.length > 0 ? 0 : -1);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «restoreFocus».
   * Nhận «{ restoreFocus = false } = {}» từ bên gọi.
   * Điểm gọi chính gồm «requestAnimationFrame», «triggerRef.current.focus».
   * Các lời gọi cập nhật gồm «setOpen», «setQuery», «setActiveIndex».
   * Điểm gọi trong mã gồm «selectBank», «handleKeyDown».
   * H01500 nhận thao tác từ E01885.
   */
  const closeDropdown = ({ restoreFocus = false } = {}) => {
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
    }
  };

  /*
   * Điểm gọi chính gồm «onChange», «closeDropdown».
   * Nhận «bank» từ bên gọi.
   * Điểm gọi trong mã gồm «handleKeyDown».
   * H01501 nhận thao tác từ E01883.
   */
  const selectBank = bank => {
    onChange?.(bank.bin);
    closeDropdown({ restoreFocus: true });
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!open», «event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' '», «event.key === 'Escape'».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «openDropdown», «event.stopPropagation», «closeDropdown», «selectBank».
   * Các lời gọi cập nhật gồm «setActiveIndex».
   * H01502 nhận thao tác từ E01884.
   */
  const handleKeyDown = event => {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        openDropdown();
      }
      return;
    }

    if (event.key === 'Escape') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
      event.stopPropagation();
      closeDropdown({ restoreFocus: true });
      return;
    }
    if (event.key === 'ArrowDown') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (flatOptions.length === 0) return;
      setActiveIndex(prev => (prev + 1) % flatOptions.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (flatOptions.length === 0) return;
      setActiveIndex(prev => (prev <= 0 ? flatOptions.length - 1 : prev - 1));
      return;
    }
    if (event.key === 'Home') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (flatOptions.length > 0) setActiveIndex(0);
      return;
    }
    if (event.key === 'End') {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      if (flatOptions.length > 0) setActiveIndex(flatOptions.length - 1);
      return;
    }
    if (event.key === 'Enter' && activeIndex >= 0 && flatOptions[activeIndex]) {
      /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
      event.preventDefault();
      selectBank(flatOptions[activeIndex]);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isSelected», «isActive».
   * Nhận «bank», «idx» từ bên gọi.
   * Điểm gọi chính gồm «String».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «BankCombobox».
   * H01503 được tham chiếu từ BankCombobox.
   */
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
        /* cập nhật qua setActiveIndex. E01882. Setter cục bộ, xem effect khi giá trị đổi. */ onMouseEnter={() => setActiveIndex(idx)}
        /* gọi tiếp onChange, closeDropdown. E01883 → H01501. */ onClick={() => selectBank(bank)}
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
    <div ref={rootRef} className="bad-combo" /* xét !open · cập nhật qua setActiveIndex. E01884 → H01502. */ onKeyDown={handleKeyDown} data-combobox-open={open ? 'true' : 'false'}>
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
        /* khóa khi disabled · xét disabled · cập nhật qua setOpen, setActiveIndex, setQuery. E01885 → H01500, H01499. */ onClick={() => (open ? closeDropdown() : openDropdown())}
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
                /* «Tìm kiếm ngân hàng» · hiển thị phụ thuộc open · cập nhật qua setQuery, setActiveIndex. E01886. */ onChange={e => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
              />
              {query && (
                <button
                  type="button"
                  className="bad-combo-clear"
                  aria-label="Xóa từ khóa tìm kiếm"
                  /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc query · cập nhật qua setQuery, setActiveIndex. E01887. */ onClick={() => {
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
                    <button type="button" className="bad-btn bad-btn-secondary bad-btn-sm" /* hiển thị phụ thuộc onRetry. E01888. Tra nơi truyền E01866. */ onClick={onRetry}>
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
