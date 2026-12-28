/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Màn hình hoặc route cho nước · cấu hình.
 * Phụ thuộc nội bộ gồm «HostSetupRequired.jsx», «PortalUI.jsx», «MotionUI.jsx», «WaterCalculationMethodSelector.jsx», «AuthContext.jsx», «host-management.js», «host.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «WaterSettingsPage», «activeProperty», «validate», «handleRequestSave», «executeSave».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * WaterSettingsPage.jsx · F00496 · docs/modules/M01.md. Mở qua /host/utilities/water/settings. ROOM_HOST, ADMIN. Các thao tác có thể đi qua A00400.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Droplet,
  History,
  Info,
  LoaderCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { Modal, StateView, useToast } from '../../components/PortalUI.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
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
 * Các lời gọi cập nhật gồm «setPropsState», «setConfigState», «setWaterMethod», «setWaterPrice», «setMinCubicMeters», «setEffectiveFromMonth».
 * Trả về cây giao diện cho React render.
 */
export default function WaterSettingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const urlPropertyId = params.get('propertyId');
  const returnMonth = params.get('month') || '';

  /* Trạng thái «propsState» được cập nhật qua «setPropsState» trong «WaterSettingsPage». */
  const [propsState, setPropsState] = useState({ loading: true, properties: [], error: '' });
  /* Trạng thái «configState» được cập nhật qua «setConfigState» trong «WaterSettingsPage». K02776 · Nơi đặt lại gồm executeSave. */
  const [configState, setConfigState] = useState({ loading: true, data: null, error: '' });

  /* Trạng thái «waterMethod» được cập nhật qua «setWaterMethod» trong «WaterSettingsPage». */
  const [waterMethod, setWaterMethod] = useState('');
  /* Trạng thái «waterPrice» được cập nhật qua «setWaterPrice» trong «WaterSettingsPage». */
  const [waterPrice, setWaterPrice] = useState('');
  /* Trạng thái «minCubicMeters» được cập nhật qua «setMinCubicMeters» trong «WaterSettingsPage». */
  const [minCubicMeters, setMinCubicMeters] = useState('0');
  /* Trạng thái «effectiveFromMonth» được cập nhật qua «setEffectiveFromMonth» trong «WaterSettingsPage». */
  const [effectiveFromMonth, setEffectiveFromMonth] = useState('');
  /* Trạng thái «errors» được cập nhật qua «setErrors» trong «WaterSettingsPage». K02781 · Nơi đặt lại gồm validate. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «saving» được cập nhật qua «setSaving». K02782 · Ban đầu false. true là đang lưu thay đổi, false là không có lượt lưu đang chạy. Nơi đặt lại gồm executeSave. */
  const [saving, setSaving] = useState(false);
  /* Trạng thái «confirmSave» được cập nhật qua «setConfirmSave». K02783 · Nơi đặt lại gồm handleRequestSave, executeSave. */
  const [confirmSave, setConfirmSave] = useState(false);

  /* Hiệu ứng liên quan đến «setPropsState», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «urlPropertyId». Hàm trả về phụ trách dọn dẹp. K02784 · Có nhánh dọn tài nguyên qua controller.abort. */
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

  /* Hiệu ứng liên quan đến «setConfigState», «catch», «then» khi phụ thuộc thay đổi, gồm «activePropertyId». Hàm trả về phụ trách dọn dẹp. K02787 · Có nhánh dọn tài nguyên qua controller.abort. */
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
        setWaterMethod(source?.waterCalculationMethod || 'METER_BASED');
        setWaterPrice(source?.waterUnitPrice != null ? String(source.waterUnitPrice) : '');
        setMinCubicMeters(
          source?.waterMinimumCubicMeters != null ? String(source.waterMinimumCubicMeters) : '0'
        );
        setEffectiveFromMonth(data.currentMonth || '');
        setErrors({});
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setConfigState({ loading: false, data: null, error: err.message || 'Không tải được cấu hình thu nước.' });
        }
      });
    return () => controller.abort();
  }, [activePropertyId]);

  const configData = configState.data;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!waterMethod», «!/^\d{1,9}$/.test(String(waterPrice).trim())», «waterMethod === 'METER_BASED'».
   * Điểm gọi chính gồm «test», «trim», «String».
   * Các lời gọi cập nhật gồm «setErrors».
   * Điểm gọi trong mã gồm «handleRequestSave».
   * H02312 được tham chiếu từ handleRequestSave.
   */
  const validate = () => {
    const next = {};
    if (!waterMethod) {
      next.waterMethod = 'Vui lòng chọn một phương thức tính tiền nước.';
    }
    if (!/^\d{1,9}$/.test(String(waterPrice).trim())) {
      next.waterPrice = 'Nhập đơn giá hoặc mức tiền nước VND hợp lệ.';
    }
    if (waterMethod === 'METER_BASED') {
      const cleaned = String(minCubicMeters ?? '0').trim();
      if (cleaned !== '' && !/^\d{1,5}(?:\.\d{1,3})?$/.test(cleaned)) {
        next.minCubicMeters = 'Nhập số khối tối thiểu không âm (ví dụ: 0 hoặc 3).';
      }
    }
    if (!effectiveFromMonth) {
      next.effectiveFromMonth = 'Chọn kỳ bắt đầu áp dụng.';
    } else if (configData?.currentMonth && effectiveFromMonth < configData.currentMonth) {
      next.effectiveFromMonth = 'Không áp dụng hồi tố cho kỳ quá khứ.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «saving || !configData?.editable», «!validate()».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «validate».
   * Các lời gọi cập nhật gồm «setConfirmSave».
   * H02313 nhận thao tác từ E03058.
   */
  const handleRequestSave = event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (saving || !configData?.editable) return;
    if (!validate()) return;
    setConfirmSave(true);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «waterMethod === 'METER_BASED' && String(minCubicMeters ?? '').trim() !== ''».
   * Điểm gọi chính gồm «trim», «String», «Number», «utilitiesApi.saveConfig», «toast».
   * Các lời gọi cập nhật gồm «setConfirmSave», «setSaving», «setConfigState».
   * Xử lý lỗi qua «err».
   * H02314 nhận thao tác từ E03067.
   */
  const executeSave = async () => {
    setConfirmSave(false);
    setSaving(true);
    try {
      const minVal =
        waterMethod === 'METER_BASED' && String(minCubicMeters ?? '').trim() !== ''
          ? Number(minCubicMeters)
          : 0;
      const updated = await utilitiesApi.saveConfig({
        propertyId: activePropertyId,
        waterCalculationMethod: waterMethod,
        waterUnitPrice: Number(waterPrice),
        waterMinimumCubicMeters: minVal,
        effectiveFromMonth,
      });
      setConfigState({ loading: false, data: updated, error: '' });
      toast?.(
        `Đã lưu cấu hình thu nước cho ${updated.propertyName} (áp dụng cho ${updated.totalRooms} phòng).`,
        'success'
      );
    } catch (err) {
      toast?.(err.message || 'Chưa lưu được cấu hình thu nước.', 'error');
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
          <MotionButton className="ut-btn-primary" /* «Thử lại» · điểm xử lý navigate. E03055. */ onClick={() => navigate(0)}>Thử lại</MotionButton>
        </StateView>
      </div>
    );
  }

  if (!activeProperty) {
    return <HostSetupRequired kind="rooms" /* onRefresh của HostSetupRequired chuyển tới navigate. E03056. */ onRefresh={() => navigate(0)} />;
  }

  const hasCurrentMonthDrafts = Boolean(
    configData &&
      effectiveFromMonth === configData.currentMonth &&
      configData.unfinalizedWaterCount > 0
  );

  return (
    <div className="ut-page is-settings">
      {/* Breadcrumb: Nước / Cấu hình thu nước */}
      <nav className="ut-breadcrumb" aria-label="Đường dẫn">
        <Link /* «Nước» · Đích theo to. E03057 → H03528. */ to={utilitiesPath('water', { propertyId: activePropertyId, month: returnMonth || undefined })}>
          Nước
        </Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">Cấu hình thu nước</span>
      </nav>

      {/* Single wide 2-column card matching reference bottom-left screen */}
      <section className="ut-ref-settings-card">
        <header className="ut-ref-settings-head">
          <span className="ut-header-emblem is-water" aria-hidden="true">
            <Droplet size={20} />
          </span>
          <div>
            <h1>Cấu hình thu nước</h1>
            <p>Thiết lập cách tính và đơn giá nước cho từng nhà trọ. Hệ thống sẽ áp dụng cho tất cả phòng.</p>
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
          <form className="ut-ref-settings-body" /* hiển thị phụ thuộc nhánh của configState.error · xét saving || !configData?.editable · cập nhật qua setConfirmSave. E03058 → H02313. */ onSubmit={handleRequestSave} noValidate>
            {/* Left Column (30%): Nhà trọ áp dụng */}
            <aside className="ut-ref-settings-left">
              <label className="ut-form-field">
                <span>Nhà trọ áp dụng</span>
                <select
                  aria-label="Chọn nhà trọ áp dụng cấu hình thu nước"
                  value={String(activePropertyId)}
                  /* «Chọn nhà trọ áp dụng cấu hình thu nước» · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setParams. E03059. */ onChange={e => {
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
                  /* khóa khi !configData.editable || saving · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setEffectiveFromMonth, setErrors. E03060. */ onChange={e => {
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
                <small>Tự động áp dụng cho toàn bộ phòng thuộc {configData.propertyName}.</small>
              </div>
            </aside>

            {/* Right Column (70%): Cách tính tiền nước */}
            <div className="ut-ref-settings-right">
              <div className="ut-section-field-label">
                Cách tính tiền nước <strong className="ut-req">*</strong>
              </div>

              <WaterCalculationMethodSelector
                method={waterMethod}
                waterUnitPrice={waterPrice}
                minCubicMeters={minCubicMeters}
                error={errors.waterPrice}
                minCubicError={errors.minCubicMeters}
                disabled={!configData.editable || saving}
                /* khóa khi !configData.editable || saving · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setWaterMethod, setErrors. E03061. */ onSelectMethod={m => {
                  setWaterMethod(m);
                  setErrors(prev => ({ ...prev, waterMethod: undefined }));
                }}
                /* khóa khi !configData.editable || saving · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setWaterPrice, setErrors. E03062. */ onPriceChange={val => {
                  setWaterPrice(val);
                  setErrors(prev => ({ ...prev, waterPrice: undefined }));
                }}
                /* khóa khi !configData.editable || saving · hiển thị phụ thuộc nhánh của configState.error · cập nhật qua setMinCubicMeters, setErrors. E03063. */ onMinCubicChange={val => {
                  setMinCubicMeters(val);
                  setErrors(prev => ({ ...prev, minCubicMeters: undefined }));
                }}
              />
              {errors.waterMethod && <p className="ut-inline-error" role="alert">{errors.waterMethod}</p>}

              {hasCurrentMonthDrafts && (
                <div className="ut-ref-notice is-warning" role="status">
                  <AlertTriangle size={16} aria-hidden="true" />
                  <span>
                    Kỳ {formatUtilityMonth(configData.currentMonth)} đang có{' '}
                    <strong>{configData.unfinalizedWaterCount} phòng</strong> đã lưu nháp. Chọn tháng sau (
                    {formatUtilityMonth(configData.nextMonth)}) nếu muốn giữ nguyên cách tính cũ cho tháng này.
                  </span>
                </div>
              )}

              <div className="ut-ref-notice">
                <Info size={16} aria-hidden="true" />
                <span>Thay đổi cấu hình sẽ áp dụng cho các kỳ ghi nước tiếp theo và không ảnh hưởng các kỳ đã chốt.</span>
              </div>

              <div className="ut-ref-settings-actions">
                <Link
                  className="ut-btn-secondary"
                  /* «Quay lại Quản lý nước» · Đích theo to · hiển thị phụ thuộc nhánh của configState.error. E03064 → H03528. */ to={utilitiesPath('water', { propertyId: activePropertyId, month: returnMonth || undefined })}
                >
                  Quay lại Quản lý nước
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
            <h2>Lịch sử cấu hình thu nước</h2>
          </header>
          <div className="ut-table-scroll">
            <table className="ut-ref-table is-compact">
              <thead>
                <tr>
                  <th>Hiệu lực từ</th>
                  <th>Đến kỳ</th>
                  <th>Phương thức tính</th>
                  <th className="is-num">Đơn giá / Mức thu</th>
                  <th className="is-num">Tối thiểu (m³)</th>
                </tr>
              </thead>
              <tbody>
                {configData.history
                  .filter(item => item.waterCalculationMethod != null)
                  .map(item => {
                    const meta = WATER_METHOD_META[item.waterCalculationMethod];
                    return (
                      <tr key={item.id}>
                        <td><strong>{formatUtilityMonth(item.effectiveFromMonth)}</strong></td>
                        <td>{item.effectiveToMonth ? formatUtilityMonth(item.effectiveToMonth) : 'Hiện tại'}</td>
                        <td>{meta?.label || '—'}</td>
                        <td className="is-num">
                          <strong className="ut-money-cell">
                            {money(item.waterUnitPrice)} {meta?.unit || ''}
                          </strong>
                        </td>
                        <td className="is-num">
                          {item.waterCalculationMethod === 'METER_BASED' && item.waterMinimumCubicMeters != null
                            ? `${item.waterMinimumCubicMeters} m³`
                            : '—'}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {confirmSave && (
        <Modal title="Xác nhận lưu cấu hình thu nước?" /* «Xác nhận lưu cấu hình thu nước?» · hiển thị phụ thuộc confirmSave · cập nhật qua setConfirmSave. E03065. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setConfirmSave(false)}>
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
              <dt>Cách tính tiền nước</dt>
              <dd>{WATER_METHOD_META[waterMethod]?.label}</dd>
            </div>
            <div>
              <dt>Mức giá áp dụng</dt>
              <dd>{money(waterPrice)} {WATER_METHOD_META[waterMethod]?.unit}</dd>
            </div>
            {waterMethod === 'METER_BASED' && Number(minCubicMeters) > 0 && (
              <div>
                <dt>Số khối tối thiểu</dt>
                <dd>{minCubicMeters} m³ / tháng</dd>
              </div>
            )}
          </dl>
          <p className="ut-confirm-note">
            Màn hình Quản lý nước sẽ tự động thích ứng theo phương thức đã chọn và áp dụng cho toàn bộ {configData.totalRooms} phòng.
          </p>
          <div className="ut-modal-actions">
            <button type="button" className="ut-btn-secondary" /* «Kiểm tra lại» · hiển thị phụ thuộc confirmSave · cập nhật qua setConfirmSave. E03066. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirmSave(false)}>
              Kiểm tra lại
            </button>
            <MotionButton type="button" className="ut-btn-primary" /* hiển thị phụ thuộc confirmSave · xét waterMethod === 'METER_BASED' && String(minCubicMeters ?? '').trim() !== '' · có thể gọi PUT /api/host/utilities/config · cập nhật qua setConfirmSave, setSaving, setConfigState. E03067 → H02314. Đích có thể có A00400. */ onClick={executeSave}>
              <Check size={15} aria-hidden="true" />
              <span>Xác nhận lưu</span>
            </MotionButton>
          </div>
        </Modal>
      )}
    </div>
  );
}
