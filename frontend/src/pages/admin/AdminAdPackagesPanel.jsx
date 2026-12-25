/*
 * Module Quảng cáo và Đẩy nổi bật · Web React (Admin Portal).
 * Màn hình Quản lý Gói quảng cáo theo phong cách Modern SaaS Pricing Dashboard:
 *   - Tiêu đề khu vực "Gói quảng cáo" kèm nút chính "+ Thêm gói" (tự chọn đúng loại đối tượng đang mở).
 *   - Thanh Segmented Control 3 phần độc lập: Nhà trọ / Phòng trọ (PROPERTY), Bài viết dịch vụ (SERVICE_POST),
 *     Bài viết cộng đồng (COMMUNITY_POST). Mặc định chọn PROPERTY, không gộp dữ liệu 3 loại vào chung một danh sách.
 *   - Lưới 3 cột Card trực quan (Cơ bản -> Nổi bật -> Cao cấp) với gradient header pastel, 9 minh họa SVG riêng biệt,
 *     3 dòng thông tin (Độ ưu tiên, Thời hạn, Vị trí hiển thị), Toggle Switch bật/tắt và nút Chỉnh sửa.
 *   - Đầy đủ Loading skeleton (3 thẻ), Empty state ("+ Thêm gói đầu tiên"), Error state ("Thử lại")
 *     và Modal xác nhận tắt gói + Modal Thêm/Chỉnh sửa (React Portal, ẩn mã gói & kiểm duyệt).
 */
import { useEffect, useImperativeHandle, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  BriefcaseBusiness,
  House,
  Info,
  Megaphone,
  Plus,
  RefreshCw,
  UsersRound,
  X,
} from 'lucide-react';
import { advertisementApi } from '../../services/advertisements.js';
import { isPerDayPackage, resolvePackageTierVisual } from '../../services/ad-pricing.js';
import {
  AD_PACKAGE_CATEGORY_META,
  computeCategoryPackageStats,
  filterAndSortPackages,
} from '../../services/ad-packages-view.js';
import { useToast } from '../../components/PortalUI.jsx';
import AdvertisingTypeTabs from '../../components/admin/ads/AdvertisingTypeTabs.jsx';
import AdvertisingPackageCard from '../../components/admin/ads/AdvertisingPackageCard.jsx';

const CATEGORY_ICONS = {
  House,
  BriefcaseBusiness,
  Users: UsersRound,
  UsersRound,
};

export const AD_PACKAGE_CATEGORIES = AD_PACKAGE_CATEGORY_META.map(cat => ({
  ...cat,
  icon: CATEGORY_ICONS[cat.iconKey] || House,
}));

export default function AdminAdPackagesPanel({
  ref,
  packages,
  placements = [],
  loading,
  error,
  onRetry,
  onPackagesChange,
}) {
  const notify = useToast();

  // Mặc định chọn loại Nhà trọ / Phòng trọ (PROPERTY); chuyển tab mượt không reload trang
  const [selectedType, setSelectedType] = useState('PROPERTY');
  const [togglingMap, setTogglingMap] = useState({});
  const [confirmDisablePkg, setConfirmDisablePkg] = useState(null);
  const [modalState, setModalState] = useState(null); // null | { mode: 'create'|'edit', packageId?, form }
  const [saving, setSaving] = useState(false);

  const categoryStats = useMemo(() => computeCategoryPackageStats(packages), [packages]);
  const visiblePackages = useMemo(
    () => filterAndSortPackages(packages, selectedType),
    [packages, selectedType]
  );
  const activeCategory =
    AD_PACKAGE_CATEGORIES.find(cat => cat.targetType === selectedType) || AD_PACKAGE_CATEGORIES[0];

  useImperativeHandle(ref, () => ({ openCreateModal }));

  // Đóng modal bằng phím Escape & khóa cuộn nền khi mở modal
  const hasAnyModal = Boolean(modalState || confirmDisablePkg);
  useEffect(() => {
    if (!hasAnyModal) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape' && !saving) {
        setModalState(null);
        setConfirmDisablePkg(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [hasAnyModal, saving]);

  function openCreateModal(targetType = selectedType) {
    setModalState({
      mode: 'create',
      form: {
        targetType,
        name: '',
        billingMode: 'PER_DAY',
        durationDays: 1,
        minDays: 1,
        maxDays: 60,
        price: '',
        priorityWeight: 100,
        displayStyle: 'TEAL',
        description: '',
        active: true,
      },
    });
  }

  function openEditModal(pkg) {
    const perDay = isPerDayPackage(pkg);
    setModalState({
      mode: 'edit',
      packageId: pkg.packageId,
      form: {
        targetType: pkg.targetType,
        name: pkg.name || '',
        billingMode: perDay ? 'PER_DAY' : 'FIXED',
        durationDays: pkg.durationDays ?? 1,
        minDays: pkg.minDays ?? 1,
        maxDays: pkg.maxDays ?? 60,
        price: pkg.price != null ? Math.round(Number(pkg.price)) : '',
        priorityWeight: pkg.priorityWeight ?? 100,
        displayStyle: pkg.displayStyle || resolvePackageTierVisual(pkg).style,
        description: pkg.description || '',
        active: Boolean(pkg.active),
      },
    });
  }

  /*
   * Handler bật / tắt gói quảng cáo qua Toggle Switch:
   * - Đang bật -> mở hộp thoại xác nhận nhẹ để tránh tắt nhầm gói đang bán.
   * - Đang tắt -> gọi PATCH /api/admin/advertisements/packages/{id}/active ngay.
   * - Disable công tắc trong lúc gọi API; nếu thất bại tự rollback trạng thái cũ & báo lỗi.
   */
  function handleSwitchClick(pkg) {
    if (togglingMap[pkg.packageId]) return;
    if (pkg.active) {
      setConfirmDisablePkg(pkg);
      return;
    }
    void executeToggleActive(pkg, true);
  }

  async function executeToggleActive(pkg, nextActive) {
    const id = pkg.packageId;
    const snapshot = packages;
    setConfirmDisablePkg(null);
    setTogglingMap(prev => ({ ...prev, [id]: true }));
    onPackagesChange(prev =>
      prev.map(item => (item.packageId === id ? { ...item, active: nextActive } : item))
    );
    try {
      const updated = await advertisementApi.adminTogglePackage(id, nextActive);
      onPackagesChange(prev =>
        prev.map(item => (item.packageId === id ? { ...item, ...updated } : item))
      );
      notify?.(
        nextActive
          ? `Đã kích hoạt gói "${pkg.name}".`
          : `Đã tắt gói "${pkg.name}". Các chiến dịch đã thanh toán vẫn hoạt động bình thường.`,
        'success'
      );
    } catch (err) {
      onPackagesChange(snapshot);
      notify?.(err.message || 'Không thể cập nhật trạng thái gói quảng cáo.', 'error');
    } finally {
      setTogglingMap(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  }

  /*
   * Handler lưu Modal Thêm gói mới hoặc Chỉnh sửa gói:
   * - Giữ nguyên tab loại đối tượng đang chọn sau khi lưu.
   * - Không yêu cầu nhập mã gói thủ công hay thiết lập kiểm duyệt trên UI.
   */
  async function handleSubmitModal(event) {
    event.preventDefault();
    if (!modalState || saving) return;
    const { mode, packageId, form } = modalState;
    const trimmedName = form.name.trim();
    const isPerDay = form.billingMode !== 'FIXED';
    const days = isPerDay ? 1 : Number(form.durationDays);
    const minDays = Number(form.minDays);
    const maxDays = Number(form.maxDays);
    const price = Number(form.price);

    if (!trimmedName) {
      notify?.('Vui lòng nhập tên gói quảng cáo.', 'error');
      return;
    }
    if (isPerDay) {
      if (
        !Number.isInteger(minDays) ||
        !Number.isInteger(maxDays) ||
        minDays < 1 ||
        maxDays > 60 ||
        maxDays < minDays
      ) {
        notify?.('Phạm vi số ngày hợp lệ nằm trong khoảng 1 đến 60 ngày.', 'error');
        return;
      }
    } else if (!Number.isInteger(days) || days < 1 || days > 365) {
      notify?.('Thời hạn quảng cáo phải là số nguyên từ 1 đến 365 ngày.', 'error');
      return;
    }
    if (!Number.isFinite(price) || price < 1000) {
      notify?.('Đơn giá quảng cáo tối thiểu là 1.000đ.', 'error');
      return;
    }

    const priorityWeight = Number(form.priorityWeight);
    if (!Number.isInteger(priorityWeight) || priorityWeight < 1 || priorityWeight > 1000) {
      notify?.('Độ ưu tiên hiển thị phải là số nguyên từ 1 đến 1000.', 'error');
      return;
    }

    setSaving(true);
    const payload = {
      targetType: form.targetType,
      name: trimmedName,
      billingMode: isPerDay ? 'PER_DAY' : 'FIXED',
      durationDays: days,
      minDays: isPerDay ? minDays : 1,
      maxDays: isPerDay ? maxDays : 60,
      price,
      priorityWeight,
      displayStyle: form.displayStyle || 'TEAL',
      description: form.description.trim(),
      active: Boolean(form.active),
    };

    try {
      if (mode === 'create') {
        const created = await advertisementApi.adminCreatePackage(payload);
        onPackagesChange(prev => [...prev, created]);
        notify?.('Đã tạo gói quảng cáo mới thành công.', 'success');
      } else {
        const updated = await advertisementApi.adminUpdatePackage(packageId, payload);
        onPackagesChange(prev =>
          prev.map(item => (item.packageId === packageId ? { ...item, ...updated } : item))
        );
        notify?.('Đã lưu thay đổi gói quảng cáo.', 'success');
      }
      setModalState(null);
    } catch (err) {
      notify?.(err.message || 'Không thể lưu thông tin gói quảng cáo.', 'error');
    } finally {
      setSaving(false);
    }
  }

  const modalCategoryLabel =
    AD_PACKAGE_CATEGORIES.find(c => c.targetType === modalState?.form?.targetType)?.label ||
    activeCategory.label;

  return (
    <div className="nh-adpkg-workspace">
      <div className="nh-adpkg-subheader">
        <h2 className="nh-adpkg-heading">Gói quảng cáo</h2>
        <AdvertisingTypeTabs
          selectedType={selectedType}
          onSelectType={setSelectedType}
          categoryStats={categoryStats}
          loading={loading}
        />
        <button
          type="button"
          className="nh-adpkg-add-btn"
          onClick={() => openCreateModal(selectedType)}
        >
          <Plus size={18} strokeWidth={2.3} aria-hidden="true" />
          <span>Thêm gói</span>
        </button>
      </div>

      {/* Nội dung danh sách thẻ gói thuộc đúng loại đối tượng đang chọn */}
      <div
        id="nh-adpkg-panel"
        role="tabpanel"
        aria-labelledby={`nh-adpkg-tab-${selectedType}`}
        className="nh-adpkg-panel"
      >
        {error ? (
          <div className="nh-adpkg-state-card is-error" role="alert">
            <span className="nh-adpkg-state-icon" aria-hidden="true">
              <AlertCircle size={26} />
            </span>
            <div className="nh-adpkg-state-copy">
              <strong>Không thể tải danh sách gói quảng cáo</strong>
              <p>{error}</p>
            </div>
            <button type="button" className="nh-adpkg-retry-btn" onClick={onRetry}>
              <RefreshCw size={15} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        ) : loading ? (
          <div
            className="nh-adpkg-grid"
            aria-busy="true"
            aria-label="Đang tải danh sách gói quảng cáo"
          >
            {[1, 2, 3].map(idx => (
              <div key={idx} className="nh-adpkg-card is-skeleton">
                <div className="nh-adpkg-skel-head">
                  <div className="nh-adpkg-skel-bar" style={{ width: '44%', height: 22 }} />
                  <div className="nh-adpkg-skel-bar" style={{ width: '62%', height: 32, marginTop: 12 }} />
                </div>
                <div className="nh-adpkg-skel-body">
                  <div className="nh-adpkg-skel-row">
                    <div className="nh-adpkg-skel-bar" style={{ width: '38%', height: 15 }} />
                    <div className="nh-adpkg-skel-bar is-pill" style={{ width: 54, height: 26 }} />
                  </div>
                  <div className="nh-adpkg-skel-row">
                    <div className="nh-adpkg-skel-bar" style={{ width: '34%', height: 15 }} />
                    <div className="nh-adpkg-skel-bar" style={{ width: '32%', height: 15 }} />
                  </div>
                  <div className="nh-adpkg-skel-row">
                    <div className="nh-adpkg-skel-bar" style={{ width: '42%', height: 15 }} />
                    <div className="nh-adpkg-skel-bar" style={{ width: '44%', height: 15 }} />
                  </div>
                </div>
                <div className="nh-adpkg-skel-foot">
                  <div className="nh-adpkg-skel-bar is-pill" style={{ width: 108, height: 26 }} />
                  <div className="nh-adpkg-skel-bar" style={{ width: 104, height: 36, borderRadius: 10 }} />
                </div>
              </div>
            ))}
          </div>
        ) : visiblePackages.length === 0 ? (
          <div className="nh-adpkg-state-card">
            <span className="nh-adpkg-state-icon is-muted" aria-hidden="true">
              <Megaphone size={28} />
            </span>
            <div className="nh-adpkg-state-copy">
              <strong>Chưa có gói quảng cáo nào</strong>
              <p>Hiện chưa có gói quảng cáo nào trong nhóm {activeCategory.label}.</p>
            </div>
            <button
              type="button"
              className="nh-adpkg-add-btn"
              onClick={() => openCreateModal(selectedType)}
            >
              <Plus size={18} strokeWidth={2.3} aria-hidden="true" />
              <span>Thêm gói đầu tiên</span>
            </button>
          </div>
        ) : (
          <div className="nh-adpkg-grid">
            {visiblePackages.map(pkg => (
              <AdvertisingPackageCard
                key={pkg.packageId}
                pkg={pkg}
                placements={placements}
                isBusy={Boolean(togglingMap[pkg.packageId])}
                onToggleActive={handleSwitchClick}
                onEdit={openEditModal}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal xác nhận tắt gói quảng cáo đang hoạt động */}
      {confirmDisablePkg &&
        createPortal(
          <div
            className="nh-ad-modal-backdrop"
            role="presentation"
            onClick={() => setConfirmDisablePkg(null)}
          >
            <div
              className="nh-ad-modal nh-ad-modal-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="nhDisablePkgTitle"
              onClick={e => e.stopPropagation()}
            >
              <header className="nh-ad-modal-header">
                <div className="nh-ad-modal-title-group">
                  <span className="nh-ad-modal-icon">
                    <AlertCircle size={20} />
                  </span>
                  <div>
                    <h2 id="nhDisablePkgTitle">Tắt gói quảng cáo?</h2>
                    <p>{confirmDisablePkg.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="nh-ad-modal-close"
                  aria-label="Đóng hộp thoại xác nhận"
                  onClick={() => setConfirmDisablePkg(null)}
                >
                  <X size={18} />
                </button>
              </header>
              <div className="nh-ad-modal-body">
                <p style={{ margin: 0, fontSize: 14, color: '#334155', lineHeight: 1.6 }}>
                  Người dùng sẽ không thể tạo đơn mua mới cho gói này sau khi tắt. Các chiến dịch đã
                  thanh toán và lịch sử giao dịch trước đó hoàn toàn không bị ảnh hưởng.
                </p>
              </div>
              <footer className="nh-ad-modal-footer">
                <button
                  type="button"
                  className="nh-ad-btn is-secondary"
                  onClick={() => setConfirmDisablePkg(null)}
                >
                  Hủy
                </button>
                <button
                  type="button"
                  className="nh-ad-btn is-primary"
                  onClick={() => void executeToggleActive(confirmDisablePkg, false)}
                >
                  Xác nhận tắt gói
                </button>
              </footer>
            </div>
          </div>,
          document.body
        )}

      {/* Modal Thêm / Chỉnh sửa gói quảng cáo (ẩn mã gói và cấu hình kiểm duyệt) */}
      {modalState &&
        createPortal(
          <div
            className="nh-ad-modal-backdrop"
            role="presentation"
            onClick={() => {
              if (!saving) setModalState(null);
            }}
          >
            <div
              className="nh-ad-modal nh-ad-modal-md"
              role="dialog"
              aria-modal="true"
              aria-labelledby="nhPkgModalTitle"
              onClick={e => e.stopPropagation()}
            >
              <header className="nh-ad-modal-header">
                <div className="nh-ad-modal-title-group">
                  <span className="nh-ad-modal-icon">
                    <Megaphone size={20} />
                  </span>
                  <div>
                    <h2 id="nhPkgModalTitle">
                      {modalState.mode === 'create'
                        ? 'Thêm gói quảng cáo'
                        : 'Chỉnh sửa gói quảng cáo'}
                    </h2>
                    <p>{modalCategoryLabel}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="nh-ad-modal-close"
                  aria-label="Đóng modal gói quảng cáo"
                  disabled={saving}
                  onClick={() => setModalState(null)}
                >
                  <X size={18} />
                </button>
              </header>

              <form onSubmit={handleSubmitModal} style={{ display: 'contents' }}>
                <div className="nh-ad-modal-body">
                  {/* Loại quảng cáo hiển thị readonly theo tab đang chọn */}
                  <div className="nh-ad-field">
                    <label htmlFor="nhPkgTargetReadonly">Loại quảng cáo</label>
                    <input
                      id="nhPkgTargetReadonly"
                      type="text"
                      value={modalCategoryLabel}
                      readOnly
                      className="is-readonly"
                    />
                  </div>

                  <div className="nh-ad-field">
                    <label htmlFor="nhPkgName">Tên gói quảng cáo *</label>
                    <input
                      id="nhPkgName"
                      type="text"
                      value={modalState.form.name}
                      onChange={e =>
                        setModalState(prev => ({
                          ...prev,
                          form: { ...prev.form, name: e.target.value },
                        }))
                      }
                      placeholder="VD: Cao cấp"
                      required
                    />
                  </div>

                  <div className="nh-ad-form-grid">
                    <div className="nh-ad-field">
                      <label htmlFor="nhPkgPrice">
                        {modalState.form.billingMode === 'FIXED'
                          ? 'Giá quảng cáo (VNĐ) *'
                          : 'Đơn giá / ngày (VNĐ) *'}
                      </label>
                      <input
                        id="nhPkgPrice"
                        type="number"
                        min={1000}
                        step={1000}
                        value={modalState.form.price}
                        onChange={e =>
                          setModalState(prev => ({
                            ...prev,
                            form: { ...prev.form, price: e.target.value },
                          }))
                        }
                        placeholder="VD: 25000"
                        required
                      />
                    </div>
                    {modalState.form.billingMode === 'FIXED' ? (
                      <div className="nh-ad-field">
                        <label htmlFor="nhPkgDuration">Thời hạn quảng cáo (ngày) *</label>
                        <input
                          id="nhPkgDuration"
                          type="number"
                          min={1}
                          max={365}
                          value={modalState.form.durationDays}
                          onChange={e =>
                            setModalState(prev => ({
                              ...prev,
                              form: { ...prev.form, durationDays: e.target.value },
                            }))
                          }
                          required
                        />
                      </div>
                    ) : (
                      <div className="nh-ad-field">
                        <label htmlFor="nhPkgMaxDays">Số ngày tối đa cho phép (1–60) *</label>
                        <input
                          id="nhPkgMaxDays"
                          type="number"
                          min={1}
                          max={60}
                          value={modalState.form.maxDays}
                          onChange={e =>
                            setModalState(prev => ({
                              ...prev,
                              form: { ...prev.form, maxDays: e.target.value },
                            }))
                          }
                          required
                        />
                      </div>
                    )}
                  </div>

                  <div className="nh-ad-form-grid">
                    <div className="nh-ad-field">
                      <label htmlFor="nhPkgPriority">Độ ưu tiên hiển thị *</label>
                      <input
                        id="nhPkgPriority"
                        type="number"
                        min={1}
                        max={1000}
                        value={modalState.form.priorityWeight}
                        onChange={e =>
                          setModalState(prev => ({
                            ...prev,
                            form: { ...prev.form, priorityWeight: e.target.value },
                          }))
                        }
                        placeholder="VD: 100 (Cơ bản), 200 (Nổi bật), 300 (Cao cấp)"
                        required
                      />
                    </div>
                    <div className="nh-ad-field">
                      <label htmlFor="nhPkgDisplayStyle">Kiểu hiển thị thẻ</label>
                      <select
                        id="nhPkgDisplayStyle"
                        value={modalState.form.displayStyle || 'TEAL'}
                        onChange={e =>
                          setModalState(prev => ({
                            ...prev,
                            form: { ...prev.form, displayStyle: e.target.value },
                          }))
                        }
                      >
                        <option value="TEAL">Xanh teal · Cơ bản</option>
                        <option value="PURPLE">Tím · Nổi bật</option>
                        <option value="GOLD">Vàng kim · Cao cấp</option>
                      </select>
                    </div>
                  </div>

                  <div className="nh-ad-field">
                    <label htmlFor="nhPkgDescription">Mô tả ngắn</label>
                    <textarea
                      id="nhPkgDescription"
                      rows={3}
                      maxLength={500}
                      value={modalState.form.description}
                      onChange={e =>
                        setModalState(prev => ({
                          ...prev,
                          form: { ...prev.form, description: e.target.value },
                        }))
                      }
                      placeholder="Mô tả ngắn gọn giá trị của gói quảng cáo..."
                    />
                  </div>

                  <div className="nh-ad-modal-switch-row">
                    <div>
                      <strong>Kích hoạt gói quảng cáo</strong>
                      <span>
                        {modalState.form.active
                          ? 'Gói sẽ hiển thị cho người dùng lựa chọn mua ngay.'
                          : 'Tạm ẩn gói khỏi giao diện mua mới.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(modalState.form.active)}
                      aria-label="Công tắc kích hoạt gói quảng cáo"
                      className={`nh-adpkg-switch${modalState.form.active ? ' is-on' : ''}`}
                      onClick={() =>
                        setModalState(prev => ({
                          ...prev,
                          form: { ...prev.form, active: !prev.form.active },
                        }))
                      }
                    >
                      <span className="nh-adpkg-switch-thumb" />
                    </button>
                  </div>

                  {modalState.mode === 'edit' && (
                    <div className="nh-ad-edit-price-note" role="note">
                      <Info size={15} aria-hidden="true" />
                      <span>
                        Thay đổi giá chỉ áp dụng cho đơn hàng mới, không ảnh hưởng đến chiến dịch đã
                        thanh toán.
                      </span>
                    </div>
                  )}
                </div>

                <footer className="nh-ad-modal-footer">
                  <button
                    type="button"
                    className="nh-ad-btn is-secondary"
                    disabled={saving}
                    onClick={() => setModalState(null)}
                  >
                    Hủy
                  </button>
                  <button type="submit" className="nh-ad-btn is-primary" disabled={saving}>
                    {saving
                      ? 'Đang lưu...'
                      : modalState.mode === 'create'
                      ? 'Tạo gói quảng cáo'
                      : 'Lưu thay đổi'}
                  </button>
                </footer>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
