import { useMemo, useState } from 'react';
import { AlertTriangle, Building2, Check, Search } from 'lucide-react';
import { detectReplacedProperties, normalizeVietnamese } from './bank-account-helpers.js';

function propertyConfigBadge(prop, editingAccountId) {
  if (prop.resolutionStatus === 'INVALID_CUSTOM_INACTIVE') {
    return { label: 'TK riêng đã ngừng dùng', tone: 'danger' };
  }
  if (!prop.useDefaultAccount && prop.effectiveAccount) {
    if (editingAccountId != null && Number(prop.customBankAccountId) === Number(editingAccountId)) {
      return { label: 'Đang dùng TK này', tone: 'teal' };
    }
    return {
      label: `TK riêng: ${prop.effectiveAccount.bankShortName} ${prop.effectiveAccount.maskedAccountNumber}`,
      tone: 'warn',
    };
  }
  if (prop.resolutionStatus === 'VALID_DEFAULT' && prop.effectiveAccount) {
    return { label: 'Đang dùng mặc định', tone: 'neutral' };
  }
  return { label: 'Chưa thiết lập', tone: 'neutral' };
}

export default function PropertyAssignmentSection({
  properties = [],
  selectedIds = [],
  editingAccountId = null,
  onChange,
}) {
  const [search, setSearch] = useState('');
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filteredProperties = useMemo(() => {
    const q = normalizeVietnamese(search);
    if (!q) return properties;
    return properties.filter(p =>
      normalizeVietnamese(`${p.propertyName || ''} ${p.address || ''}`).includes(q)
    );
  }, [properties, search]);

  const replacedProperties = useMemo(
    () => detectReplacedProperties(selectedIds, properties, editingAccountId),
    [selectedIds, properties, editingAccountId]
  );

  const toggleProperty = propertyId => {
    if (selectedSet.has(propertyId)) {
      onChange(selectedIds.filter(id => id !== propertyId));
    } else {
      onChange([...selectedIds, propertyId]);
    }
  };

  const selectAllVisible = () => {
    const next = new Set(selectedIds);
    filteredProperties.forEach(p => next.add(p.propertyId));
    onChange([...next]);
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <section className="bad-section" aria-labelledby="propertyScopeHeading">
      <div className="bad-section-head">
        <div>
          <h3 id="propertyScopeHeading" className="bad-section-title">
            Phạm vi áp dụng
          </h3>
          <p className="bad-section-desc">
            Chọn nhà trọ sử dụng tài khoản này để nhận thanh toán.
          </p>
        </div>
        <span className="bad-count-pill" aria-live="polite">
          Đã chọn {selectedIds.length}/{properties.length}
        </span>
      </div>

      {properties.length === 0 ? (
        <div className="bad-empty-inline">
          <Building2 size={16} aria-hidden="true" />
          <span>Bạn chưa có nhà trọ nào. Bạn vẫn có thể lưu tài khoản và gán cho nhà trọ sau.</span>
        </div>
      ) : (
        <>
          <div className="bad-prop-toolbar">
            {properties.length >= 4 && (
              <div className="bad-prop-search-wrap">
                <Search size={14} className="bad-prop-search-ico" aria-hidden="true" />
                <input
                  type="text"
                  className="bad-prop-search"
                  placeholder="Tìm nhanh nhà trọ..."
                  aria-label="Tìm nhà trọ áp dụng"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            )}
            <div className="bad-prop-toolbar-actions">
              <button
                type="button"
                className="bad-link-btn"
                disabled={filteredProperties.length === 0 || filteredProperties.every(p => selectedSet.has(p.propertyId))}
                onClick={selectAllVisible}
              >
                Chọn tất cả
              </button>
              <span className="bad-sep" aria-hidden="true">·</span>
              <button
                type="button"
                className="bad-link-btn"
                disabled={selectedIds.length === 0}
                onClick={clearAll}
              >
                Bỏ chọn tất cả
              </button>
            </div>
          </div>

          <div className="bad-prop-list" role="group" aria-label="Danh sách nhà trọ thuộc quyền quản lý">
            {filteredProperties.length === 0 ? (
              <p className="bad-prop-empty-search">Không có nhà trọ phù hợp với &ldquo;{search}&rdquo;.</p>
            ) : (
              filteredProperties.map(prop => {
                const checked = selectedSet.has(prop.propertyId);
                const badge = propertyConfigBadge(prop, editingAccountId);
                return (
                  <label
                    key={prop.propertyId}
                    className={`bad-prop-card ${checked ? 'is-selected' : ''}`}
                  >
                    <input
                      type="checkbox"
                      className="bad-sr-only"
                      checked={checked}
                      onChange={() => toggleProperty(prop.propertyId)}
                    />
                    <span className={`bad-checkbox-visual ${checked ? 'is-checked' : ''}`} aria-hidden="true">
                      {checked && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="bad-prop-icon" aria-hidden="true">
                      <Building2 size={16} />
                    </span>
                    <span className="bad-prop-body">
                      <span className="bad-prop-top">
                        <strong className="bad-prop-name">{prop.propertyName}</strong>
                        <span className={`bad-mini-badge is-${badge.tone}`}>{badge.label}</span>
                      </span>
                      <span className="bad-prop-addr">
                        {prop.address || 'Chưa cập nhật địa chỉ'}
                        {prop.roomCount != null ? ` · ${prop.roomCount} phòng` : ''}
                      </span>
                    </span>
                  </label>
                );
              })
            )}
          </div>

          {replacedProperties.length > 0 && (
            <div className="bad-callout is-warn" role="status">
              <AlertTriangle size={16} aria-hidden="true" className="bad-callout-ico" />
              <div>
                <strong>Thay thế tài khoản nhận tiền riêng</strong>
                <p>
                  {replacedProperties.length === 1
                    ? `Nhà trọ "${replacedProperties[0].propertyName}" đang dùng tài khoản riêng khác.`
                    : `${replacedProperties.length} nhà trọ (${replacedProperties.map(p => p.propertyName).join(', ')}) đang dùng tài khoản riêng khác.`}{' '}
                  Sau khi lưu, các nhà trọ này sẽ chuyển sang tài khoản mới (hóa đơn đã phát hành trước đó không bị thay đổi).
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
