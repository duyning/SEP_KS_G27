/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Màn hình hoặc route cho điện nước.
 * Phụ thuộc nội bộ gồm «HostSetupRequired.jsx», «PortalUI.jsx», «VndMoneyInput.jsx», «MotionUI.jsx», «WaterCalculationMethodSelector.jsx», «AuthContext.jsx», «host-management.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityConfigurationPage», «activeProperty», «validate», «handleRequestSave», «executeSave».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityConfigurationPage.jsx · F00494 · docs/modules/M01.md. Mở qua /host/utilities/settings. ROOM_HOST, ADMIN. Các thao tác có thể đi qua A00400.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Droplets,
  History,
  Info,
  LoaderCircle,
  Save,
  Settings,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import VndMoneyInput from '../../components/VndMoneyInput.jsx';
import WaterCalculationMethodSelector from '../../components/utilities/WaterCalculationMethodSelector.jsx';
import { getHostWorkspaceMemory, updateHostWorkspaceMemory } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import {
  WATER_METHOD_META,
  formatUtilityMonth,
  utilitiesApi,
  utilitiesPath,
} from '../../services/utilities-v2.js';
import '../../styles/host-utilities-v2.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «!list.length», «activePropertyId».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user?.userId, urlPropertyId]», «useMemo [propsState.properties, urlPropertyId, user?.userId]», «useEffect [activePropertyId, user?.userId]».
 * Điểm gọi chính gồm «useAuth», «useNavigate», «useToast», «useSearchParams», «params.get», «useState».
 * Các lời gọi cập nhật gồm «setPropsState», «setConfigState», «setElectricityPrice», «setWaterMethod», «setWaterPrice», «setEffectiveFromMonth».
 * Trả về cây giao diện cho React render.
 */
export default function UtilityConfigurationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const urlPropertyId = params.get('propertyId');

  /* Trạng thái «propsState» được cập nhật qua «setPropsState» trong «UtilityConfigurationPage». */
  const [propsState, setPropsState] = useState({ loading: true, properties: [], error: '' });
  /* Trạng thái «configState» được cập nhật qua «setConfigState» trong «UtilityConfigurationPage». K02723 · Nơi đặt lại gồm executeSave. */
  const [configState, setConfigState] = useState({ loading: true, data: null, error: '' });

  /* Trạng thái «electricityPrice» được cập nhật qua «setElectricityPrice» trong «UtilityConfigurationPage». */
  const [electricityPrice, setElectricityPrice] = useState('');
  /* Trạng thái «waterMethod» được cập nhật qua «setWaterMethod» trong «UtilityConfigurationPage». */
  const [waterMethod, setWaterMethod] = useState('');
  /* Trạng thái «waterPrice» được cập nhật qua «setWaterPrice» trong «UtilityConfigurationPage». */
  const [waterPrice, setWaterPrice] = useState('');
  /* Trạng thái «effectiveFromMonth» được cập nhật qua «setEffectiveFromMonth» trong «UtilityConfigurationPage». */
  const [effectiveFromMonth, setEffectiveFromMonth] = useState('');
  /* Trạng thái «errors» được cập nhật qua «setErrors» trong «UtilityConfigurationPage». K02728 · Nơi đặt lại gồm validate. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «saving» được cập nhật qua «setSaving». K02729 · Ban đầu false. true là đang lưu thay đổi, false là không có lượt lưu đang chạy. Nơi đặt lại gồm executeSave. */
  const [saving, setSaving] = useState(false);
  /* Trạng thái «confirmSave» được cập nhật qua «setConfirmSave». K02730 · Nơi đặt lại gồm handleRequestSave, executeSave. */
  const [confirmSave, setConfirmSave] = useState(false);

  /* Hiệu ứng liên quan đến «setPropsState», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «urlPropertyId». Hàm trả về phụ trách dọn dẹp. K02731 · Có nhánh dọn tài nguyên qua controller.abort. */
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

  /* Tính lại «activeProperty» khi phụ thuộc thay đổi, gồm «propsState.properties», «urlPropertyId», «user.userId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!list.length».
   * Điểm gọi chính gồm «getHostWorkspaceMemory», «list.find», «String».
   */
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

  /* Hiệu ứng liên quan đến «updateHostWorkspaceMemory», «String» khi phụ thuộc thay đổi, gồm «activePropertyId», «user.userId». */
  useEffect(() => {
    if (activePropertyId) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(activePropertyId) });
    }
  }, [activePropertyId, user?.userId]);

  /* Hiệu ứng liên quan đến «setConfigState», «catch», «then» khi phụ thuộc thay đổi, gồm «activePropertyId». Hàm trả về phụ trách dọn dẹp. K02734 · Có nhánh dọn tài nguyên qua controller.abort. */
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
        setWaterMethod(source?.waterCalculationMethod || '');
        setWaterPrice(
          source?.waterUnitPrice != null
            ? String(source.waterUnitPrice)
            : ''
        );
        setEffectiveFromMonth(data.currentMonth || '');
        setErrors({});
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setConfigState({ loading: false, data: null, error: err.message || 'Không tải được cấu hình điện nước.' });
        }
      });
    return () => controller.abort();
  }, [activePropertyId]);

  const configData = configState.data;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{1,9}$/.test(String(electricityPrice).trim())», «!waterMethod», «!/^\d{1,9}$/.test(String(waterPrice).trim())».
   * Điểm gọi chính gồm «test», «trim», «String».
   * Các lời gọi cập nhật gồm «setErrors».
   * Điểm gọi trong mã gồm «handleRequestSave».
   * H02286 được tham chiếu từ handleRequestSave.
   */
  const validate = () => {
    const next = {};
    if (!/^\d{1,9}$/.test(String(electricityPrice).trim())) {
      next.electricityPrice = 'Nhập đơn giá điện VND nguyên hợp lệ (ví dụ: 3.500).';
    }
    if (!waterMethod) {
      next.waterMethod = 'Chọn một phương thức tính tiền nước cho nhà trọ.';
    }
    if (!/^\d{1,9}$/.test(String(waterPrice).trim())) {
      next.waterPrice = 'Nhập đơn giá hoặc mức tiền nước VND nguyên hợp lệ.';
    }
    if (!effectiveFromMonth) {
      next.effectiveFromMonth = 'Chọn kỳ bắt đầu áp dụng.';
    } else if (configData?.currentMonth && effectiveFromMonth < configData.currentMonth) {
      next.effectiveFromMonth = 'Không được áp dụng hồi tố cho kỳ quá khứ. Chọn từ tháng hiện tại trở đi.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «saving || !configData?.editable», «!validate()».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validate».
   * Các lời gọi cập nhật gồm «setConfirmSave».
   * H02287 nhận thao tác từ E03014.
   */
  const handleRequestSave = event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (saving || !configData?.editable) return;
    if (!validate()) return;
    setConfirmSave(true);
  };

  /*
   * Điểm gọi chính gồm «utilitiesApi.saveConfig», «Number», «toast», «formatUtilityMonth».
   * Các lời gọi cập nhật gồm «setConfirmSave», «setSaving», «setConfigState».
   * Xử lý lỗi qua «err».
   * H02288 nhận thao tác từ E03021.
   */
  const executeSave = async () => {
    setConfirmSave(false);
    setSaving(true);
    try {
      const updated = await utilitiesApi.saveConfig({
        propertyId: activePropertyId,
        electricityUnitPrice: Number(electricityPrice),
        waterCalculationMethod: waterMethod,
        waterUnitPrice: Number(waterPrice),
        effectiveFromMonth,
      });
      setConfigState({ loading: false, data: updated, error: '' });
      toast?.(
        `Đã lưu cấu hình điện nước cho ${updated.propertyName} (áp dụng ${updated.totalRooms} phòng từ ${formatUtilityMonth(effectiveFromMonth)}).`,
        'success'
      );
    } catch (err) {
      toast?.(err.message || 'Chưa lưu được cấu hình điện nước.', 'error');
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
          <MotionButton className="hm-btn hm-btn-primary" /* «Thử lại» · điểm xử lý navigate. E03009. */ onClick={() => navigate(0)}>Thử lại</MotionButton>
        </StateView>
      </div>
    );
  }

  if (!activeProperty) {
    return <HostSetupRequired kind="rooms" /* onRefresh của HostSetupRequired chuyển tới navigate. E03010. */ onRefresh={() => navigate(0)} />;
  }

  const hasCurrentMonthDrafts = Boolean(
    configData &&
      effectiveFromMonth === configData.currentMonth &&
      (configData.unfinalizedElectricityCount > 0 || configData.unfinalizedWaterCount > 0)
  );

  return (
    <div className="ut-page is-settings">
      <header className="ut-page-header">
        <div className="ut-header-lead">
          <span className="ut-header-icon is-settings" aria-hidden="true">
            <Settings size={22} />
          </span>
          <div>
            <div className="ut-header-title-row">
              <h1>Cấu hình điện nước</h1>
              {configData && (
                <span className="ut-period-pill">{configData.totalRooms} phòng áp dụng</span>
              )}
            </div>
            <p>Cấu hình một lần theo từng nhà trọ — toàn bộ phòng hiện tại và phòng tạo mới tự động kế thừa.</p>
          </div>
        </div>

        <div className="ut-header-actions">
          <Link className="hm-btn" /* Đích theo to. E03011 → H03528. */ to={utilitiesPath('electricity', { propertyId: activePropertyId })}>
            <Zap size={15} aria-hidden="true" />
            <span>Quản lý điện</span>
          </Link>
          <Link className="hm-btn" /* Đích theo to. E03012 → H03528. */ to={utilitiesPath('water', { propertyId: activePropertyId })}>
            <Droplets size={15} aria-hidden="true" />
            <span>Quản lý nước</span>
          </Link>
        </div>
      </header>

      {/* PROPERTY SELECTOR BAR */}
      <section className="ut-config-scope-bar">
        <label className="ut-filter-field is-property">
          <span>
            <Building2 size={13} aria-hidden="true" /> Nhà trọ áp dụng
          </span>
          <select
            aria-label="Chọn nhà trọ để cấu hình điện nước"
            value={String(activePropertyId)}
            /* «Chọn nhà trọ để cấu hình điện nước» · cập nhật qua setParams. E03013. */ onChange={e => {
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

        {configData && (
          <div className="ut-scope-summary">
            <span>
              Đang áp dụng cho <strong>{configData.totalRooms} phòng</strong> thuộc <strong>{configData.propertyName}</strong>.
            </span>
            {configData.activeConfig?.updatedAt && (
              <small>
                Cập nhật gần nhất: {new Date(configData.activeConfig.updatedAt).toLocaleString('vi-VN')}
              </small>
            )}
          </div>
        )}
      </section>

      {configState.loading ? (
        <div className="ut-skeleton-table" />
      ) : configState.error ? (
        <StateView kind="error" message={configState.error} />
      ) : (
        <form className="ut-config-layout" /* hiển thị phụ thuộc nhánh của configState.error · xét saving || !configData?.editable · cập nhật qua setConfirmSave. E03014 → H02287. */ onSubmit={handleRequestSave} noValidate>
          {/* SECTION 1: ELECTRICITY CONFIG */}
          <section className="ut-config-card">
            <header className="ut-config-card-head">
              <span className="ut-card-badge is-electricity" aria-hidden="true">
                <Zap size={18} />
              </span>
              <div>
                <h2>Cấu hình giá điện</h2>
                <p>Đơn giá này được tự động sử dụng tại màn Quản lý điện. Không cần nhập lại cho từng phòng.</p>
              </div>
            </header>

            <div className="ut-config-grid">
              <label className="ut-form-field">
                <span>Đơn giá điện (đ/kWh) <strong className="ut-req">*</strong></span>
                <div className="ut-price-input-wrap">
                  <VndMoneyInput
                    value={electricityPrice}
                    disabled={!configData.editable || saving}
                    placeholder="Ví dụ: 3.500"
                    maxLength={12}
                    aria-invalid={Boolean(errors.electricityPrice)}
                    /* «Ví dụ: 3.500» · khóa khi !configData.editable || saving · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setElectricityPrice, setErrors. E03015. */ onChange={e => {
                      setElectricityPrice(e.target.value);
                      setErrors(prev => ({ ...prev, electricityPrice: undefined }));
                    }}
                  />
                  <span className="ut-price-suffix">đ/kWh</span>
                </div>
                {errors.electricityPrice && <small className="ut-inline-error" role="alert">{errors.electricityPrice}</small>}
              </label>

              <label className="ut-form-field">
                <span>
                  <Calendar size={13} aria-hidden="true" /> Kỳ bắt đầu áp dụng <strong className="ut-req">*</strong>
                </span>
                <input
                  type="month"
                  value={effectiveFromMonth}
                  min={configData.currentMonth}
                  max="9998-12"
                  disabled={!configData.editable || saving}
                  /* khóa khi !configData.editable || saving · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setEffectiveFromMonth, setErrors. E03016. */ onChange={e => {
                    setEffectiveFromMonth(e.target.value);
                    setErrors(prev => ({ ...prev, effectiveFromMonth: undefined }));
                  }}
                />
                <small className="ut-field-hint">
                  Ưu tiên áp dụng từ kỳ hiện tại ({formatUtilityMonth(configData.currentMonth)}) hoặc kỳ tiếp theo ({formatUtilityMonth(configData.nextMonth)}).
                </small>
                {errors.effectiveFromMonth && <small className="ut-inline-error" role="alert">{errors.effectiveFromMonth}</small>}
              </label>
            </div>
          </section>

          {/* SECTION 2: WATER CONFIG */}
          <section className="ut-config-card">
            <header className="ut-config-card-head">
              <span className="ut-card-badge is-water" aria-hidden="true">
                <Droplets size={18} />
              </span>
              <div>
                <h2>Cấu hình phương thức tính tiền nước</h2>
                <p>Chọn một phương thức duy nhất cho nhà trọ. Màn hình Quản lý nước sẽ tự động thích ứng theo phương thức đã chọn.</p>
              </div>
            </header>

            {configData.legacyHint?.hasMixedRoomTypeRates && !configData.activeConfig && (
              <div className="ut-banner is-info" role="status">
                <Info size={16} aria-hidden="true" />
                <span>
                  Các loại phòng cũ của nhà trọ đang có mức giá nước khác nhau. Vui lòng chọn phương thức và đơn giá chuẩn để áp dụng thống nhất từ kỳ mới (dữ liệu lịch sử các kỳ cũ vẫn được giữ nguyên).
                </span>
              </div>
            )}

            <WaterCalculationMethodSelector
              method={waterMethod}
              waterUnitPrice={waterPrice}
              error={errors.waterPrice}
              disabled={!configData.editable || saving}
              /* khóa khi !configData.editable || saving · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setWaterMethod, setErrors. E03017. */ onSelectMethod={m => {
                setWaterMethod(m);
                setErrors(prev => ({ ...prev, waterMethod: undefined }));
              }}
              /* khóa khi !configData.editable || saving · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setWaterPrice, setErrors. E03018. */ onPriceChange={val => {
                setWaterPrice(val);
                setErrors(prev => ({ ...prev, waterPrice: undefined }));
              }}
            />
            {errors.waterMethod && <p className="ut-inline-error" role="alert">{errors.waterMethod}</p>}
          </section>

          {/* PROTECTION & WARNINGS */}
          {hasCurrentMonthDrafts && (
            <div className="ut-banner is-warning" role="status">
              <AlertTriangle size={17} aria-hidden="true" />
              <span>
                Kỳ {formatUtilityMonth(configData.currentMonth)} đang có{' '}
                <strong>{configData.unfinalizedElectricityCount} bản ghi điện</strong> và{' '}
                <strong>{configData.unfinalizedWaterCount} bản ghi nước</strong> đã lưu nháp chưa chốt. Nếu bạn muốn giữ nguyên giá cũ cho tháng này, hãy đặt <em>Kỳ bắt đầu áp dụng</em> sang tháng tiếp theo ({formatUtilityMonth(configData.nextMonth)}).
              </span>
            </div>
          )}

          <div className="ut-banner is-info">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>
              Thay đổi cấu hình <strong>không cập nhật hồi tố</strong> những kỳ đã chốt hoặc phiếu thu đã phát hành. Mọi bản ghi đã chốt đều lưu snapshot đơn giá và phương thức tại thời điểm chốt.
            </span>
          </div>

          {/* SUBMIT BAR */}
          <div className="ut-config-submit-bar">
            <MotionButton
              type="submit"
              className="hm-btn hm-btn-primary"
              disabled={!configData.editable || saving}
            >
              {saving ? <LoaderCircle size={16} className="spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
              <span>{saving ? 'Đang lưu cấu hình…' : 'Lưu cấu hình'}</span>
            </MotionButton>
          </div>

          {/* SECTION 3: HISTORY */}
          {configData.history?.length > 0 && (
            <section className="ut-config-card">
              <header className="ut-config-card-head">
                <span className="ut-card-badge is-neutral" aria-hidden="true">
                  <History size={18} />
                </span>
                <div>
                  <h2>Lịch sử thay đổi cấu hình điện nước</h2>
                  <p>Mỗi kỳ tính tiền tự động lấy đúng cấu hình có hiệu lực tại thời điểm đó.</p>
                </div>
              </header>

              <div className="ut-history-table-wrap">
                <table className="ut-history-table">
                  <thead>
                    <tr>
                      <th>Hiệu lực từ</th>
                      <th>Đến kỳ</th>
                      <th className="is-num">Giá điện</th>
                      <th>Phương thức nước</th>
                      <th className="is-num">Đơn giá nước</th>
                    </tr>
                  </thead>
                  <tbody>
                    {configData.history.map(item => {
                      const meta = WATER_METHOD_META[item.waterCalculationMethod];
                      return (
                        <tr key={item.id}>
                          <td><strong>{formatUtilityMonth(item.effectiveFromMonth)}</strong></td>
                          <td>{item.effectiveToMonth ? formatUtilityMonth(item.effectiveToMonth) : 'Hiện tại'}</td>
                          <td className="is-num"><strong>{money(item.electricityUnitPrice)}/kWh</strong></td>
                          <td>{meta?.label || '—'}</td>
                          <td className="is-num">
                            <strong>{money(item.waterUnitPrice)} {meta?.unit || ''}</strong>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </form>
      )}

      {confirmSave && (
        <Modal title="Xác nhận lưu cấu hình điện nước?" /* «Xác nhận lưu cấu hình điện nước?» · hiển thị phụ thuộc confirmSave · cập nhật qua setConfirmSave. E03019. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setConfirmSave(false)}>
          <dl className="ut-confirm-dl">
            <div>
              <dt>Nhà trọ áp dụng</dt>
              <dd>{configData.propertyName} ({configData.totalRooms} phòng)</dd>
            </div>
            <div>
              <dt>Kỳ bắt đầu có hiệu lực</dt>
              <dd>{formatUtilityMonth(effectiveFromMonth)}</dd>
            </div>
            <div>
              <dt>Đơn giá điện</dt>
              <dd>{money(electricityPrice)} đ/kWh</dd>
            </div>
            <div>
              <dt>Cách tính nước</dt>
              <dd>
                {WATER_METHOD_META[waterMethod]?.label} — {money(waterPrice)} {WATER_METHOD_META[waterMethod]?.unit}
              </dd>
            </div>
          </dl>
          <p style={{ margin: '12px 0 18px', fontSize: 13, color: '#475569' }}>
            Cấu hình sẽ tự động áp dụng cho toàn bộ {configData.totalRooms} phòng thuộc nhà trọ và các phòng tạo mới, không ảnh hưởng các kỳ đã chốt trước đó.
          </p>
          <div className="ut-modal-actions">
            <button type="button" className="hm-btn" /* «Kiểm tra lại» · hiển thị phụ thuộc confirmSave · cập nhật qua setConfirmSave. E03020. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirmSave(false)}>
              Kiểm tra lại
            </button>
            <MotionButton type="button" className="hm-btn hm-btn-primary" /* «Xác nhận lưu cấu hình» · hiển thị phụ thuộc confirmSave · có thể gọi PUT /api/host/utilities/config · cập nhật qua setConfirmSave, setSaving, setConfigState. E03021 → H02288. Đích có thể có A00400. */ onClick={executeSave}>
              Xác nhận lưu cấu hình
            </MotionButton>
          </div>
        </Modal>
      )}
    </div>
  );
}
