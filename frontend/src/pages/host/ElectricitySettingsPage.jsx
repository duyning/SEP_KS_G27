import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  History,
  Info,
  LoaderCircle,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import VndMoneyInput from '../../components/VndMoneyInput.jsx';
import { getHostWorkspaceMemory, updateHostWorkspaceMemory } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import {
  formatUtilityMonth,
  utilitiesApi,
  utilitiesPath,
} from '../../services/utilities-v2.js';
import '../../styles/host-utilities-v2.css';

export default function ElectricitySettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const urlPropertyId = params.get('propertyId');
  const returnMonth = params.get('month') || '';

  const [propsState, setPropsState] = useState({ loading: true, properties: [], error: '' });
  const [configState, setConfigState] = useState({ loading: true, data: null, error: '' });

  const [electricityPrice, setElectricityPrice] = useState('');
  const [effectiveFromMonth, setEffectiveFromMonth] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setPropsState(prev => ({ ...prev, loading: true, error: '' }));
    hostApi
      .rooms(controller.signal, urlPropertyId || undefined)
      .then(data => {
        if (!controller.signal.aborted) {
          setPropsState({ loading: false, properties: data?.properties || [], error: '' });
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setPropsState({ loading: false, properties: [], error: err.message || 'Không tải được danh sách nhà trọ.' });
        }
      });
    return () => controller.abort();
  }, [user?.userId, urlPropertyId]);

  const activeProperty = useMemo(() => {
    const list = propsState.properties;
    if (!list.length) return null;
    const savedId = getHostWorkspaceMemory(user?.userId).selectedPropertyId;
    return (
      list.find(p => String(p.propertyId) === String(urlPropertyId)) ||
      list.find(p => String(p.propertyId) === String(savedId)) ||
      list[0]
    );
  }, [propsState.properties, urlPropertyId, user?.userId]);

  const activePropertyId = activeProperty?.propertyId ?? null;

  useEffect(() => {
    if (activePropertyId) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(activePropertyId) });
    }
  }, [activePropertyId, user?.userId]);

  useEffect(() => {
    if (!activePropertyId) return;
    const controller = new AbortController();
    setConfigState({ loading: true, data: null, error: '' });
    utilitiesApi
      .getConfig(activePropertyId, null, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;
        setConfigState({ loading: false, data, error: '' });
        const source = data.latestConfig || data.activeConfig;
        setElectricityPrice(
          source?.electricityUnitPrice != null
            ? String(source.electricityUnitPrice)
            : data.legacyHint?.suggestedElectricityPrice != null
              ? String(data.legacyHint.suggestedElectricityPrice)
              : ''
        );
        setEffectiveFromMonth(data.currentMonth || '');
        setErrors({});
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setConfigState({ loading: false, data: null, error: err.message || 'Không tải được cấu hình giá điện.' });
        }
      });
    return () => controller.abort();
  }, [activePropertyId]);

  const configData = configState.data;

  const validate = () => {
    const next = {};
    if (!/^\d{1,9}$/.test(String(electricityPrice).trim())) {
      next.electricityPrice = 'Nhập đơn giá điện VND hợp lệ (ví dụ: 3.500).';
    }
    if (!effectiveFromMonth) {
      next.effectiveFromMonth = 'Chọn kỳ bắt đầu áp dụng.';
    } else if (configData?.currentMonth && effectiveFromMonth < configData.currentMonth) {
      next.effectiveFromMonth = 'Không áp dụng hồi tố cho kỳ quá khứ.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRequestSave = event => {
    event.preventDefault();
    if (saving || !configData?.editable) return;
    if (!validate()) return;
    setConfirmSave(true);
  };

  const executeSave = async () => {
    setConfirmSave(false);
    setSaving(true);
    try {
      const updated = await utilitiesApi.saveConfig({
        propertyId: activePropertyId,
        electricityUnitPrice: Number(electricityPrice),
        effectiveFromMonth,
      });
      setConfigState({ loading: false, data: updated, error: '' });
      toast?.(
        `Đã lưu đơn giá điện ${money(electricityPrice)}/kWh cho ${updated.propertyName} từ ${formatUtilityMonth(effectiveFromMonth)}.`,
        'success'
      );
    } catch (err) {
      toast?.(err.message || 'Chưa lưu được cấu hình giá điện.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (propsState.loading) {
    return (
      <div className="ut-page">
        <div className="ut-skeleton-header" />
        <div className="ut-skeleton-table" />
      </div>
    );
  }

  if (propsState.error) {
    return (
      <div className="ut-page">
        <StateView kind="error" message={propsState.error}>
          <MotionButton className="ut-btn-primary" onClick={() => navigate(0)}>Thử lại</MotionButton>
        </StateView>
      </div>
    );
  }

  if (!activeProperty) {
    return <HostSetupRequired kind="rooms" onRefresh={() => navigate(0)} />;
  }

  const hasCurrentMonthDrafts = Boolean(
    configData &&
      effectiveFromMonth === configData.currentMonth &&
      configData.unfinalizedElectricityCount > 0
  );

  return (
    <div className="ut-page is-settings">
      {/* Breadcrumb */}
      <nav className="ut-breadcrumb" aria-label="Đường dẫn">
        <Link to={utilitiesPath('electricity', { propertyId: activePropertyId, month: returnMonth || undefined })}>
          Điện
        </Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">Cấu hình giá điện</span>
      </nav>

      {/* Main 2-column configuration card matching reference */}
      <section className="ut-ref-settings-card">
        <header className="ut-ref-settings-head">
          <span className="ut-header-emblem is-electricity" aria-hidden="true">
            <Zap size={20} />
          </span>
          <div>
            <h1>Cấu hình giá điện</h1>
            <p>Thiết lập đơn giá điện cho từng nhà trọ. Hệ thống sẽ tự động áp dụng cho tất cả phòng.</p>
          </div>
        </header>

        {configState.loading ? (
          <div className="ut-ref-settings-loading">
            <div className="ut-skeleton-table" />
          </div>
        ) : configState.error ? (
          <div style={{ padding: 24 }}>
            <StateView kind="error" message={configState.error} />
          </div>
        ) : (
          <form className="ut-ref-settings-body" onSubmit={handleRequestSave} noValidate>
            {/* Left Column (30%): Property & effective period */}
            <aside className="ut-ref-settings-left">
              <label className="ut-form-field">
                <span>Nhà trọ áp dụng</span>
                <select
                  aria-label="Chọn nhà trọ áp dụng giá điện"
                  value={String(activePropertyId)}
                  onChange={e => {
                    const next = new URLSearchParams(params);
                    next.set('propertyId', e.target.value);
                    setParams(next);
                  }}
                >
                  {propsState.properties.map(p => (
                    <option key={p.propertyId} value={String(p.propertyId)}>
                      {p.name}
                      {p.status !== 'ACTIVE' ? ' (Tạm ẩn)' : ''}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ut-form-field">
                <span>Áp dụng từ kỳ</span>
                <input
                  type="month"
                  value={effectiveFromMonth}
                  min={configData.currentMonth}
                  max="9998-12"
                  disabled={!configData.editable || saving}
                  onChange={e => {
                    setEffectiveFromMonth(e.target.value);
                    setErrors(prev => ({ ...prev, effectiveFromMonth: undefined }));
                  }}
                />
                {errors.effectiveFromMonth && (
                  <small className="ut-inline-error" role="alert">{errors.effectiveFromMonth}</small>
                )}
              </label>

              <div className="ut-settings-scope-note">
                <span>Phạm vi áp dụng</span>
                <strong>{configData.totalRooms} phòng</strong>
                <small>Tự động áp dụng cho toàn bộ phòng hiện có và phòng mới tạo thuộc {configData.propertyName}.</small>
              </div>
            </aside>

            {/* Right Column (70%): Electricity pricing */}
            <div className="ut-ref-settings-right">
              <label className="ut-form-field">
                <span>
                  Đơn giá điện (đ/kWh) <strong className="ut-req">*</strong>
                </span>
                <div className="ut-price-input-wrap">
                  <VndMoneyInput
                    value={electricityPrice}
                    disabled={!configData.editable || saving}
                    placeholder="3.500"
                    maxLength={12}
                    aria-invalid={Boolean(errors.electricityPrice)}
                    onChange={e => {
                      setElectricityPrice(e.target.value);
                      setErrors(prev => ({ ...prev, electricityPrice: undefined }));
                    }}
                  />
                  <span className="ut-price-suffix">đ/kWh</span>
                </div>
                {errors.electricityPrice && (
                  <small className="ut-inline-error" role="alert">{errors.electricityPrice}</small>
                )}
              </label>

              {hasCurrentMonthDrafts && (
                <div className="ut-ref-notice is-warning" role="status">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>
                    Kỳ {formatUtilityMonth(configData.currentMonth)} đang có{' '}
                    <strong>{configData.unfinalizedElectricityCount} phòng</strong> đã lưu nháp. Chọn tháng sau (
                    {formatUtilityMonth(configData.nextMonth)}) nếu muốn giữ nguyên đơn giá cũ cho tháng này.
                  </span>
                </div>
              )}

              <div className="ut-ref-notice">
                <Info size={16} aria-hidden="true" />
                <span>
                  Thay đổi cấu hình sẽ áp dụng cho các kỳ ghi điện từ thời điểm hiệu lực và không ảnh hưởng các kỳ đã chốt.
                </span>
              </div>

              <div className="ut-ref-settings-actions">
                <Link
                  className="ut-btn-secondary"
                  to={utilitiesPath('electricity', { propertyId: activePropertyId, month: returnMonth || undefined })}
                >
                  Quay lại Quản lý điện
                </Link>
                <MotionButton
                  type="submit"
                  className="ut-btn-primary"
                  disabled={!configData.editable || saving}
                >
                  {saving ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
                  <span>{saving ? 'Đang lưu…' : 'Lưu cấu hình'}</span>
                </MotionButton>
              </div>
            </div>
          </form>
        )}
      </section>

      {/* Compact History Card */}
      {configData?.history?.length > 0 && (
        <section className="ut-ref-history-card">
          <header className="ut-ref-history-head">
            <History size={16} aria-hidden="true" />
            <h2>Lịch sử đơn giá điện</h2>
          </header>
          <div className="ut-table-scroll">
            <table className="ut-ref-table is-compact">
              <thead>
                <tr>
                  <th>Hiệu lực từ</th>
                  <th>Đến kỳ</th>
                  <th className="is-num">Đơn giá điện</th>
                </tr>
              </thead>
              <tbody>
                {configData.history
                  .filter(item => item.electricityUnitPrice != null)
                  .map(item => (
                    <tr key={item.id}>
                      <td><strong>{formatUtilityMonth(item.effectiveFromMonth)}</strong></td>
                      <td>{item.effectiveToMonth ? formatUtilityMonth(item.effectiveToMonth) : 'Hiện tại'}</td>
                      <td className="is-num">
                        <strong className="ut-money-cell">{money(item.electricityUnitPrice)}/kWh</strong>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {confirmSave && (
        <Modal title="Xác nhận lưu cấu hình giá điện?" onClose={() => setConfirmSave(false)}>
          <dl className="ut-confirm-dl">
            <div>
              <dt>Nhà trọ áp dụng</dt>
              <dd>{configData.propertyName} ({configData.totalRooms} phòng)</dd>
            </div>
            <div>
              <dt>Áp dụng từ kỳ</dt>
              <dd>{formatUtilityMonth(effectiveFromMonth)}</dd>
            </div>
            <div>
              <dt>Đơn giá điện</dt>
              <dd>{money(electricityPrice)} đ/kWh</dd>
            </div>
          </dl>
          <p className="ut-confirm-note">
            Đơn giá mới sẽ tự động áp dụng cho toàn bộ phòng thuộc nhà trọ và không làm thay đổi các kỳ điện đã chốt trước đó.
          </p>
          <div className="ut-modal-actions">
            <button type="button" className="ut-btn-secondary" onClick={() => setConfirmSave(false)}>
              Kiểm tra lại
            </button>
            <MotionButton type="button" className="ut-btn-primary" onClick={executeSave}>
              <Check size={15} aria-hidden="true" />
              <span>Xác nhận lưu</span>
            </MotionButton>
          </div>
        </Modal>
      )}
    </div>
  );
}
