/*
 * Module Quảng cáo Nhà trọ · Dropdown chọn nội dung quảng cáo (Nhà trọ / Loại phòng) có hình ảnh.
 * Thay thế hoàn toàn modal chọn nội dung riêng; hỗ trợ phân nhóm NHÀ TRỌ / LOẠI PHÒNG,
 * tìm kiếm nhanh khi nhiều mục, và điều hướng bàn phím.
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Building2, Check, ChevronDown, DoorOpen, Search } from 'lucide-react';
import { buildPropertyTargetKey } from './property-ad-checkout-helpers.js';

function TargetThumbnail({ target, thumbnailUrl }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [thumbnailUrl]);

  if (thumbnailUrl && !failed) {
    return (
      <img
        src={thumbnailUrl}
        alt=""
        className="pad-target-thumb-img"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span className="pad-target-thumb-fallback" aria-hidden="true">
      {target?.targetSubId == null ? <Building2 size={22} /> : <DoorOpen size={22} />}
    </span>
  );
}

export default function AdvertisingTargetSelect({
  properties,
  roomTypes,
  selectedTarget,
  thumbnailMap = {},
  disabled = false,
  onSelect,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);
  const listId = useId();

  const totalCount = properties.length + roomTypes.length;
  const showSearch = totalCount > 5;
  const selectedKey = buildPropertyTargetKey(selectedTarget);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = event => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const filterList = list => {
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      item =>
        String(item.title || '').toLowerCase().includes(q) ||
        String(item.subtitle || '').toLowerCase().includes(q)
    );
  };

  const filteredProps = useMemo(() => filterList(properties), [properties, search]);
  const filteredRooms = useMemo(() => filterList(roomTypes), [roomTypes, search]);

  const pick = target => {
    onSelect(target);
    setOpen(false);
    setSearch('');
  };

  const selectedThumb = selectedTarget ? thumbnailMap[selectedTarget.targetId] : null;

  return (
    <section className="pad-section" aria-label="Nội dung quảng cáo">
      <h3 className="pad-section-title">Nội dung quảng cáo</h3>

      <div className={`pad-target-select${open ? ' is-open' : ''}`} ref={wrapRef}>
        <button
          ref={triggerRef}
          type="button"
          className="pad-target-trigger"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(prev => !prev)}
        >
          <span className="pad-target-thumb">
            <TargetThumbnail target={selectedTarget} thumbnailUrl={selectedThumb} />
          </span>
          <span className="pad-target-copy">
            <strong className="pad-target-name">
              {selectedTarget?.title || 'Chọn nhà trọ hoặc loại phòng'}
            </strong>
            <span className="pad-target-sub">
              {selectedTarget?.subtitle || 'Chỉ hiển thị nội dung đủ điều kiện quảng cáo'}
            </span>
          </span>
          <ChevronDown size={19} className="pad-target-chevron" aria-hidden="true" />
        </button>

        {open && (
          <div className="pad-target-menu" id={listId} role="listbox" aria-label="Danh sách nhà trọ và loại phòng">
            {showSearch && (
              <div className="pad-target-search">
                <Search size={15} aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Tìm nhanh nhà trọ hoặc loại phòng..."
                  autoFocus
                />
              </div>
            )}

            <div className="pad-target-menu-scroll">
              {filteredProps.length > 0 && (
                <div className="pad-target-group">
                  <div className="pad-target-group-label">NHÀ TRỌ</div>
                  {filteredProps.map(item => {
                    const key = buildPropertyTargetKey(item);
                    const isSelected = key === selectedKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`pad-target-option${isSelected ? ' is-selected' : ''}`}
                        onClick={() => pick(item)}
                      >
                        <span className="pad-target-option-thumb">
                          <TargetThumbnail target={item} thumbnailUrl={thumbnailMap[item.targetId]} />
                        </span>
                        <span className="pad-target-option-copy">
                          <strong>{item.title}</strong>
                          <span>
                            {item.subtitle}
                            {item.activeCampaignId ? ' · Đang chạy QC (gia hạn / nâng cấp)' : ''}
                          </span>
                        </span>
                        {isSelected && <Check size={17} className="pad-target-option-check" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredRooms.length > 0 && (
                <div className="pad-target-group">
                  <div className="pad-target-group-label">LOẠI PHÒNG</div>
                  {filteredRooms.map(item => {
                    const key = buildPropertyTargetKey(item);
                    const isSelected = key === selectedKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`pad-target-option${isSelected ? ' is-selected' : ''}`}
                        onClick={() => pick(item)}
                      >
                        <span className="pad-target-option-thumb">
                          <TargetThumbnail target={item} thumbnailUrl={thumbnailMap[item.targetId]} />
                        </span>
                        <span className="pad-target-option-copy">
                          <strong>{item.title}</strong>
                          <span>
                            {item.subtitle}
                            {item.activeCampaignId ? ' · Đang chạy QC (gia hạn / nâng cấp)' : ''}
                          </span>
                        </span>
                        {isSelected && <Check size={17} className="pad-target-option-check" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredProps.length === 0 && filteredRooms.length === 0 && (
                <div className="pad-target-no-match">Không tìm thấy nội dung phù hợp.</div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
