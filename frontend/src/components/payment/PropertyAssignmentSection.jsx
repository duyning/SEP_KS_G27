/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «bank-account-helpers.js».
 * Được tham chiếu từ «BankAccountDialog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «propertyConfigBadge», «PropertyAssignmentSection», «selectedSet», «filteredProperties», «replacedProperties», «toggleProperty», «selectAllVisible».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PropertyAssignmentSection.jsx · F00362 · docs/modules/M02.md.
 */
import { useMemo, useState } from 'react';
import { AlertTriangle, Building2, Check, Search } from 'lucide-react';
import { detectReplacedProperties, normalizeVietnamese } from './bank-account-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «prop.resolutionStatus === 'INVALID_CUSTOM_INACTIVE'», «!prop.useDefaultAccount && prop.effectiveAccount», «editingAccountId != null && Number(prop.customBankAccountId) === Number(editingAccountId)».
 * Nhận «prop», «editingAccountId» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * Điểm gọi trong mã gồm «PropertyAssignmentSection».
 * H01507 được tham chiếu từ PropertyAssignmentSection.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!q», «properties.length === 0», «filteredProperties.length === 0».
 * Nhận «{ properties = [], selectedIds = [], editingAccountId = null, onChange, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [selectedIds]», «useMemo [properties, search]», «useMemo [selectedIds, properties, editingAccountId]».
 * Điểm gọi chính gồm «useState», «normalizeVietnamese», «properties.filter», «includes», «detectReplacedProperties», «filteredProperties.every».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyAssignmentSection({
  properties = [],
  selectedIds = [],
  editingAccountId = null,
  onChange,
}) {
  /* Trạng thái «search» được cập nhật qua «setSearch». */
  const [search, setSearch] = useState('');
  /* Tính lại «selectedSet» khi phụ thuộc thay đổi, gồm «selectedIds». */
  /* Đọc hoặc tra cứu «selectedSet» trong phạm vi nhà trọ. */
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  /* Tính lại «filteredProperties» khi phụ thuộc thay đổi, gồm «properties», «search». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!q».
   * Điểm gọi chính gồm «normalizeVietnamese», «properties.filter», «includes».
   */
  const filteredProperties = useMemo(() => {
    const q = normalizeVietnamese(search);
    if (!q) return properties;
    return properties.filter(p =>
      normalizeVietnamese(`${p.propertyName || ''} ${p.address || ''}`).includes(q)
    );
  }, [properties, search]);

  /* Tính lại «replacedProperties» khi phụ thuộc thay đổi, gồm «selectedIds», «properties», «editingAccountId». */
  /* Điểm gọi chính gồm «detectReplacedProperties». */
  const replacedProperties = useMemo(
    () => detectReplacedProperties(selectedIds, properties, editingAccountId),
    [selectedIds, properties, editingAccountId]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectedSet.has(propertyId)».
   * Nhận «propertyId» · nhà trọ từ bên gọi.
   * Điểm gọi chính gồm «selectedSet.has», «onChange», «selectedIds.filter».
   * H01512 nhận thao tác từ E01902.
   */
  const toggleProperty = propertyId => {
    if (selectedSet.has(propertyId)) {
      onChange(selectedIds.filter(id => id !== propertyId));
    } else {
      onChange([...selectedIds, propertyId]);
    }
  };

  /* Điểm gọi chính gồm «filteredProperties.forEach», «next.add», «onChange». H01513 nhận thao tác từ E01900. */
  const selectAllVisible = () => {
    const next = new Set(selectedIds);
    filteredProperties.forEach(p => next.add(p.propertyId));
    onChange([...next]);
  };

  /* Điểm gọi chính gồm «onChange». H01514 nhận thao tác từ E01901. */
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
                  /* «Tìm nhà trọ áp dụng» · hiển thị phụ thuộc properties.length >= 4 · cập nhật qua setSearch. E01899. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setSearch(e.target.value)}
                />
              </div>
            )}
            <div className="bad-prop-toolbar-actions">
              <button
                type="button"
                className="bad-link-btn"
                disabled={filteredProperties.length === 0 || filteredProperties.every(p => selectedSet.has(p.propertyId))}
                /* «Chọn tất cả» · khóa khi filteredProperties.length === 0 || filteredProperties.every(p => selectedSet.has(p.propertyId)) · hiển thị phụ thuộc nhánh của properties.length === 0. E01900 → H01513. Tra nơi truyền E01872. */ onClick={selectAllVisible}
              >
                Chọn tất cả
              </button>
              <span className="bad-sep" aria-hidden="true">·</span>
              <button
                type="button"
                className="bad-link-btn"
                disabled={selectedIds.length === 0}
                /* «Bỏ chọn tất cả» · khóa khi selectedIds.length === 0 · hiển thị phụ thuộc nhánh của properties.length === 0. E01901 → H01514. Tra nơi truyền E01872. */ onClick={clearAll}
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
                      /* hiển thị phụ thuộc nhánh của filteredProperties.length === 0 · xét selectedSet.has(propertyId). E01902 → H01512. Tra nơi truyền E01872. */ onChange={() => toggleProperty(prop.propertyId)}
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
