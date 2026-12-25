/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Màn hình hoặc route cho chủ trọ · hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «HostSetupRequired.jsx», «PortalUI.jsx», «RoomBillingPage.jsx», «MotionUI.jsx», «AuthContext.jsx», «host-management.js», «host.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostBillingPage», «activeProperty».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostBillingPage.jsx · F00478 · docs/modules/M02.md. Mở qua /host/billing. ROOM_HOST, ADMIN.
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { StateView } from '../../components/PortalUI.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import RoomBillingPage from '../../components/RoomBillingPage.jsx';
import { getHostWorkspaceMemory, updateHostWorkspaceMemory } from '../../services/host-management.js';
import '../../styles/room-billing.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted», «!list.length», «activeProperty?.propertyId».
 * Hook và phụ thuộc trực tiếp gồm «useEffect [user?.userId, urlPropertyId, reloadTick]», «useMemo [state.properties, urlPropertyId, user?.userId]», «useEffect [activeProperty?.propertyId, user?.userId]».
 * Điểm gọi chính gồm «useAuth», «useNavigate», «useSearchParams», «params.get», «useState», «catch».
 * Các lời gọi cập nhật gồm «setState».
 * Trả về cây giao diện cho React render.
 */
export default function HostBillingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const urlPropertyId = params.get('propertyId');
  /* Trạng thái «state» được cập nhật qua «setState» trong «HostBillingPage». */
  const [state, setState] = useState({ loading: true, properties: [], pendingCount: 0, error: '' });
  /* Trạng thái «reloadTick» được cập nhật qua «setReloadTick». */
  const [reloadTick, setReloadTick] = useState(0);

  /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «user.userId», «urlPropertyId», «reloadTick». Hàm trả về phụ trách dọn dẹp. K02493 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    setState(prev => ({ ...prev, loading: true, error: '' }));
    hostApi
      .rooms(controller.signal, urlPropertyId || undefined)
      .then(data => {
        if (!controller.signal.aborted) {
          setState({
            loading: false,
            properties: data?.properties || [],
            pendingCount: data?.pendingRegistrationCount || 0,
            error: '',
          });
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setState({
            loading: false,
            properties: [],
            pendingCount: 0,
            error: err.message || 'Không tải được danh sách nhà trọ.',
          });
        }
      });
    return () => controller.abort();
  }, [user?.userId, urlPropertyId, reloadTick]);

  /* Tính lại «activeProperty» khi phụ thuộc thay đổi, gồm «state.properties», «urlPropertyId», «user.userId». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!list.length».
   * Điểm gọi chính gồm «getHostWorkspaceMemory», «list.find», «String».
   */
  const activeProperty = useMemo(() => {
    const list = state.properties;
    if (!list.length) return null;
    const savedId = getHostWorkspaceMemory(user?.userId).selectedPropertyId;
    return (
      list.find(p => String(p.propertyId) === String(urlPropertyId)) ||
      list.find(p => String(p.propertyId) === String(savedId)) ||
      list[0]
    );
  }, [state.properties, urlPropertyId, user?.userId]);

  /* Hiệu ứng liên quan đến «updateHostWorkspaceMemory», «String» khi phụ thuộc thay đổi, gồm «activeProperty.propertyId», «user.userId». */
  useEffect(() => {
    if (activeProperty?.propertyId) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(activeProperty.propertyId) });
    }
  }, [activeProperty?.propertyId, user?.userId]);

  if (state.loading) {
    return (
      <div className="hb-standalone-wrap">
        <div className="hb-kpi-grid" aria-hidden="true">
          {[1, 2, 3].map(idx => (
            <div key={idx} className="hb-skeleton-kpi" />
          ))}
        </div>
        <div className="hb-skeleton-list" aria-hidden="true">
          {[1, 2, 3].map(idx => (
            <div key={idx} className="hb-skeleton-row" />
          ))}
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="hb-standalone-wrap">
        <StateView kind="error" message={state.error}>
          <MotionButton className="hm-btn hm-btn-primary" /* «Thử lại» · cập nhật qua setReloadTick. E02704. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setReloadTick(t => t + 1)}>
            Thử lại
          </MotionButton>
        </StateView>
      </div>
    );
  }

  if (!activeProperty) {
    return (
      <div className="hb-standalone-wrap">
        <HostSetupRequired
          kind="rooms"
          pendingCount={state.pendingCount}
          /* onRefresh của HostSetupRequired chuyển tới navigate. E02705. */ onRefresh={() => navigate(0)}
        />
      </div>
    );
  }

  return (
    <div className="hb-standalone-wrap">
      <RoomBillingPage
        key={activeProperty.propertyId}
        property={activeProperty}
        properties={state.properties}
        standalone
      />
    </div>
  );
}
