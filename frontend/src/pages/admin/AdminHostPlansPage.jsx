/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Màn hình hoặc route cho quản trị · chủ trọ.
 * Phụ thuộc nội bộ gồm «HostPlans.jsx», «AdminPlanCatalogCard.jsx», «AssignPlanDrawer.jsx», «CreatePlanShortcutCard.jsx», «HostSubscriptionTable.jsx», «PlanFormDialog.jsx», «RevokeSubscriptionDialog.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AdminHostPlansPage», «loadData», «openCreateModal», «openEditModal», «openGrantDrawer», «handleSavePlan», «handleConfirmGrant».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AdminHostPlansPage.jsx · F00474 · docs/modules/M07.md. Mở qua /admin/host-plans. ADMIN. Các thao tác có thể đi qua A00157.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import useRealtime from '../../hooks/useRealtime.js';
import {
  AlertCircle,
  CheckCircle2,
  History,
  Layers,
  Plus,
  RefreshCw,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import Modal from '../../components/common/Modal.jsx';
import { planApi } from '../../components/HostPlans.jsx';
import { extractPlanFeatures } from '../../components/subscription/subscription-helpers.js';
import AdminPlanCatalogCard from '../../components/admin-plans/AdminPlanCatalogCard.jsx';
import CreatePlanShortcutCard from '../../components/admin-plans/CreatePlanShortcutCard.jsx';
import HostSubscriptionTable from '../../components/admin-plans/HostSubscriptionTable.jsx';
import SubscriptionHistoryTable from '../../components/admin-plans/SubscriptionHistoryTable.jsx';
import PlanFormDialog from '../../components/admin-plans/PlanFormDialog.jsx';
import AssignPlanDrawer from '../../components/admin-plans/AssignPlanDrawer.jsx';
import RevokeSubscriptionDialog from '../../components/admin-plans/RevokeSubscriptionDialog.jsx';
import '../../styles/host-subscription.css';
import '../../styles/admin-host-plans.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «manual && inFlightRef.current», «manual», «Array.isArray(rows)».
 * Hook và phụ thuộc trực tiếp gồm «useCallback []», «useEffect [loadData]».
 * Điểm gọi chính gồm «useState», «useRef», «Promise.all», «planApi.list», «planApi.overview», «loadData».
 * Các lời gọi cập nhật gồm «setRefreshing», «setPlans», «setOverview», «setError», «setLoaded».
 * Xử lý lỗi qua «e».
 * Trả về cây giao diện cho React render.
 */
export default function AdminHostPlansPage() {
  /* Trạng thái «plans» được cập nhật qua «setPlans» trong «AdminHostPlansPage». */
  const [plans, setPlans] = useState([]);
  /* Trạng thái «overview» được cập nhật qua «setOverview» trong «AdminHostPlansPage». */
  const [overview, setOverview] = useState(null);
  /* Trạng thái «loaded» được cập nhật qua «setLoaded» trong «AdminHostPlansPage». */
  const [loaded, setLoaded] = useState(false);
  /* Trạng thái «tab» được cập nhật qua «setTab». */
  const [tab, setTab] = useState('catalog');

  /* Trạng thái «editTarget» được cập nhật qua «setEditTarget». K02416 · Nơi đặt lại gồm openCreateModal, openEditModal, handleSavePlan. */
  const [editTarget, setEditTarget] = useState(undefined); // undefined = closed, null = create new, object = edit
  /* Trạng thái «drawerOpen» được cập nhật qua «setDrawerOpen». K02417 · Nơi đặt lại gồm openGrantDrawer, handleConfirmGrant. */
  const [drawerOpen, setDrawerOpen] = useState(false);
  /* Trạng thái «drawerHostId» được cập nhật qua «setDrawerHostId». K02418 · Nơi đặt lại gồm openGrantDrawer. */
  const [drawerHostId, setDrawerHostId] = useState('');
  /* Trạng thái «toggleTarget» được cập nhật qua «setToggleTarget». K02419 · Nơi đặt lại gồm handleConfirmToggle. */
  const [toggleTarget, setToggleTarget] = useState(null);
  /* Trạng thái «revokeTarget» được cập nhật qua «setRevokeTarget». K02420 · Nơi đặt lại gồm handleConfirmRevoke. */
  const [revokeTarget, setRevokeTarget] = useState(null);

  /* Trạng thái «error» được cập nhật qua «setError» trong «AdminHostPlansPage». K02421 · Nơi đặt lại gồm handleConfirmToggle. */
  const [error, setError] = useState('');
  /* Trạng thái «modalError» được cập nhật qua «setModalError». K02422 · Nơi đặt lại gồm openCreateModal, openEditModal, openGrantDrawer. */
  const [modalError, setModalError] = useState('');
  /* Trạng thái «revokeError» được cập nhật qua «setRevokeError». K02423 · Nơi đặt lại gồm handleConfirmRevoke. */
  const [revokeError, setRevokeError] = useState('');
  /* Trạng thái «message» được cập nhật qua «setMessage». K02424 · Nơi đặt lại gồm handleSavePlan, handleConfirmGrant, handleConfirmToggle. */
  const [message, setMessage] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02425 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSavePlan, handleConfirmGrant, handleConfirmToggle. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing» trong «AdminHostPlansPage». K02426 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. */
  const [refreshing, setRefreshing] = useState(false);
  /* Giữ «inFlightRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const inFlightRef = useRef(false);

  /* Giữ tham chiếu hàm «loadData» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «manual && inFlightRef.current», «manual», «Array.isArray(rows)».
   * Nhận «{ manual = false } = {}» từ bên gọi.
   * Điểm gọi chính gồm «Promise.all», «planApi.list», «planApi.overview».
   * Các lời gọi cập nhật gồm «setRefreshing», «setPlans», «setOverview», «setError», «setLoaded».
   * Xử lý lỗi qua «e».
   * Điểm gọi trong mã gồm «AdminHostPlansPage», «handleSavePlan», «handleConfirmGrant».
   * K02428 · Đường gọi có thể tới A00151, A00150.
   */
  const loadData = useCallback(async ({ manual = false } = {}) => {
    if (manual && inFlightRef.current) return;
    inFlightRef.current = true;
    if (manual) setRefreshing(true);
    try {
      const [rows, summary] = await Promise.all([planApi.list(), planApi.overview()]);
      setPlans(Array.isArray(rows) ? rows : []);
      setOverview(summary || null);
      setError('');
    } catch (e) {
      setError(e.message || 'Không tải được dữ liệu gói chủ trọ.');
    } finally {
      setLoaded(true);
      inFlightRef.current = false;
      if (manual) setRefreshing(false);
    }
  }, []);

  /* Hiệu ứng liên quan đến «loadData» khi phụ thuộc thay đổi, gồm «loadData». */
  useEffect(() => {
    loadData();
  }, [loadData]);
  useRealtime(()=>{if(!inFlightRef.current)loadData();},{types:['host.plan.*'],scopes:['admin','public']});

  /*
   * Xử lý «openCreateModal» trong phạm vi quản trị · chủ trọ.
   * Các lời gọi cập nhật gồm «setModalError», «setEditTarget».
   * H02088 nhận thao tác từ E02635, E02646.
   */
  function openCreateModal() {
    setModalError('');
    setEditTarget(null);
  }

  /*
   * Điểm gọi chính gồm «extractPlanFeatures».
   * Nhận «plan» từ bên gọi.
   * Các lời gọi cập nhật gồm «setModalError», «setEditTarget».
   * H02089 nhận thao tác từ E02644.
   */
  function openEditModal(plan) {
    setModalError('');
    setEditTarget({ ...plan, features: extractPlanFeatures(plan) });
  }

  /*
   * Điểm gọi chính gồm «String».
   * Nhận «hostId = ''» từ bên gọi.
   * Các lời gọi cập nhật gồm «setModalError», «setDrawerHostId», «setDrawerOpen».
   * H02090 nhận thao tác từ E02636, E02642.
   */
  function openGrantDrawer(hostId = '') {
    setModalError('');
    setDrawerHostId(String(hostId || ''));
    setDrawerOpen(true);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy».
   * Nhận «planId», «payload» từ bên gọi.
   * Điểm gọi chính gồm «planApi.save», «loadData».
   * Các lời gọi cập nhật gồm «setBusy», «setModalError», «setMessage», «setEditTarget».
   * Xử lý lỗi qua «e».
   * H02091 nhận thao tác từ E02647.
   */
  async function handleSavePlan(planId, payload) {
    if (busy) return;
    setBusy(true);
    setModalError('');
    setMessage('');
    try {
      await planApi.save(planId, payload);
      await loadData();
      setEditTarget(undefined);
      setMessage('Đã lưu gói dịch vụ. Danh mục tự cập nhật; gói đã cấp trước đó vẫn giữ nguyên quyền lợi đã chốt.');
    } catch (e) {
      setModalError(e.message || 'Không thể lưu gói dịch vụ.');
    } finally {
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy».
   * Nhận «host», «payload» từ bên gọi.
   * Điểm gọi chính gồm «planApi.grant», «loadData».
   * Các lời gọi cập nhật gồm «setBusy», «setModalError», «setMessage», «setDrawerOpen».
   * Xử lý lỗi qua «e».
   * H02092 nhận thao tác từ E02649.
   */
  async function handleConfirmGrant(host, payload) {
    if (busy) return;
    setBusy(true);
    setModalError('');
    setMessage('');
    try {
      await planApi.grant(host.id, payload);
      await loadData();
      setDrawerOpen(false);
      setMessage(`Đã lưu quyết định cấp gói cho ${host?.name || `chủ trọ #${host.id}`}. Không phát sinh thu tiền.`);
    } catch (e) {
      setModalError(e.message || 'Không thể cấp gói cho chủ trọ.');
    } finally {
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!toggleTarget || busy», «toggleTarget.active».
   * Điểm gọi chính gồm «planApi.save», «extractPlanFeatures», «loadData».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setMessage», «setToggleTarget».
   * Xử lý lỗi qua «e».
   * H02093 nhận thao tác từ E02655.
   */
  async function handleConfirmToggle() {
    if (!toggleTarget || busy) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await planApi.save(toggleTarget.id, {
        ...toggleTarget,
        features: extractPlanFeatures(toggleTarget),
        active: !toggleTarget.active,
      });
      await loadData();
      setMessage(
        toggleTarget.active
          ? `Đã ngừng cung cấp gói "${toggleTarget.name}". Các gói đã cấp vẫn giữ hiệu lực.`
          : `Đã mở cung cấp lại gói "${toggleTarget.name}".`
      );
      setToggleTarget(null);
    } catch (e) {
      setError(e.message || 'Không thể cập nhật trạng thái gói.');
      setToggleTarget(null);
    } finally {
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!host || busy».
   * Nhận «host» từ bên gọi.
   * Điểm gọi chính gồm «planApi.revoke», «loadData».
   * Các lời gọi cập nhật gồm «setBusy», «setRevokeError», «setMessage», «setRevokeTarget».
   * Xử lý lỗi qua «e».
   * H02094 nhận thao tác từ E02651.
   */
  async function handleConfirmRevoke(host) {
    if (!host || busy) return;
    setBusy(true);
    setRevokeError('');
    setMessage('');
    try {
      await planApi.revoke(host.id);
      await loadData();
      setRevokeTarget(null);
      setMessage(`Đã thu hồi quyền/gói của ${host.name || `chủ trọ #${host.id}`} về gói Free mặc định.`);
    } catch (e) {
      // Keep RevokeSubscriptionDialog open and display exact API error inline
      setRevokeError(e.message || 'Không thể thu hồi gói của chủ trọ.');
    } finally {
      setBusy(false);
    }
  }

  const hostRows = overview?.hosts || [];
  const historyRows = overview?.history || [];
  const paidHostCount = hostRows.filter(h => h.access?.type === 'PAID').length;
  const catalogIsCompact = plans.length <= 1;

  return (
    <div className="ahp-page">
      {/* 4.1 Page Header */}
      <header className="ahp-header">
        <div className="ahp-header-copy">
          <h1>Gói chủ trọ</h1>
          <p>Quản lý gói dịch vụ, quyền lợi và cấp gói cho chủ trọ.</p>
        </div>

        <div className="ahp-header-actions">
          <button
            type="button"
            className="ahp-btn ahp-btn-secondary"
            /* khóa khi busy · cập nhật qua setModalError, setEditTarget. E02635 → H02088. */ onClick={openCreateModal}
            disabled={busy}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Tạo gói mới</span>
          </button>

          <button
            type="button"
            className="ahp-btn ahp-btn-primary"
            /* khóa khi busy · cập nhật qua setModalError, setDrawerHostId, setDrawerOpen. E02636 → H02090. */ onClick={() => openGrantDrawer()}
            disabled={busy}
          >
            <UserPlus size={16} aria-hidden="true" />
            <span>Cấp gói cho chủ trọ</span>
          </button>
        </div>
      </header>

      {/* Feedback & Error Banners */}
      {message && (
        <div className="ahp-banner ahp-banner--success" role="status">
          <div className="ahp-banner-body">
            <CheckCircle2 size={17} aria-hidden="true" />
            <span>{message}</span>
          </div>
          <button
            type="button"
            className="ahp-clear-btn"
            aria-label="Đóng thông báo"
            /* «Đóng thông báo» · hiển thị phụ thuộc message · cập nhật qua setMessage. E02637. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMessage('')}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {error && (
        <div className="ahp-banner ahp-banner--danger" role="alert">
          <div className="ahp-banner-body">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="ahp-btn ahp-btn-secondary ahp-btn-sm"
            /* khóa khi refreshing · hiển thị phụ thuộc error · xét manual && inFlightRef.current · cập nhật qua setRefreshing, setPlans, setOverview. E02638 → H02087. */ onClick={() => loadData({ manual: true })}
            disabled={refreshing}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* 4.2 KPI Overview */}
      <section className="ahp-kpi-grid" aria-label="Tổng quan gói chủ trọ">
        <article className="ahp-kpi-card" title="Số lượng gói đang ở trạng thái cung cấp (bao gồm gói Free mặc định)">
          <div className="ahp-kpi-content">
            <span className="ahp-kpi-label">Gói đang cung cấp</span>
            <strong className="ahp-kpi-value">
              {overview ? overview.offered.toLocaleString('vi-VN') : '—'}
            </strong>
            <span className="ahp-kpi-hint">
              {loaded ? `Trên tổng ${plans.length} gói trong hệ thống` : 'Đang đồng bộ số liệu…'}
            </span>
          </div>
          <div className="ahp-kpi-icon ahp-kpi-icon--teal" aria-hidden="true">
            <Layers size={20} />
          </div>
        </article>

        <article className="ahp-kpi-card" title="Số chủ trọ đang hoạt động có gói trả phí còn hiệu lực">
          <div className="ahp-kpi-content">
            <span className="ahp-kpi-label">Chủ trọ dùng gói trả phí</span>
            <strong className="ahp-kpi-value">
              {overview ? paidHostCount.toLocaleString('vi-VN') : '—'}
            </strong>
            <span className="ahp-kpi-hint">
              {overview ? `Trong ${hostRows.length} chủ trọ đang hoạt động` : 'Đang đồng bộ số liệu…'}
            </span>
          </div>
          <div className="ahp-kpi-icon ahp-kpi-icon--blue" aria-hidden="true">
            <Users size={20} />
          </div>
        </article>

        <article className="ahp-kpi-card" title="Tổng số bản ghi cấp và thu hồi gói đã lưu trong lịch sử hệ thống">
          <div className="ahp-kpi-content">
            <span className="ahp-kpi-label">Tổng lượt cấp gói</span>
            <strong className="ahp-kpi-value">
              {overview ? overview.grantsTotal.toLocaleString('vi-VN') : '—'}
            </strong>
            <span className="ahp-kpi-hint">Ghi nhận xuyên suốt lịch sử vận hành</span>
          </div>
          <div className="ahp-kpi-icon ahp-kpi-icon--amber" aria-hidden="true">
            <History size={20} />
          </div>
        </article>
      </section>

      {/* 4.3 Navigation Tabs */}
      <div className="ahp-tabs-bar">
        <div className="ahp-tabs-list" role="tablist" aria-label="Quản lý gói chủ trọ">
          {[
            { key: 'catalog', label: 'Danh mục gói', count: loaded ? plans.length : null },
            { key: 'hosts', label: 'Chủ trọ đang dùng', count: overview ? hostRows.length : null },
            { key: 'history', label: 'Lịch sử cấp gói', count: overview ? historyRows.length : null },
          ].map(item => (
            <button
              key={item.key}
              type="button"
              role="tab"
              id={`ahp-tab-${item.key}`}
              aria-controls={`ahp-panel-${item.key}`}
              aria-selected={tab === item.key}
              className="ahp-tab-btn"
              /* cập nhật qua setTab. E02639. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setTab(item.key)}
            >
              <span>{item.label}</span>
              {item.count != null && <span className="ahp-tab-count">{item.count}</span>}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="ahp-btn ahp-btn-secondary ahp-refresh-btn"
          title="Làm mới danh mục và thống kê"
          aria-label="Làm mới dữ liệu"
          aria-busy={refreshing}
          disabled={refreshing || busy}
          /* «Làm mới dữ liệu» · khóa khi refreshing || busy · xét manual && inFlightRef.current · cập nhật qua setRefreshing, setPlans, setOverview. E02640 → H02087. */ onClick={() => loadData({ manual: true })}
        >
          <RefreshCw size={15} className={refreshing ? 'ahp-spin' : undefined} aria-hidden="true" />
          <span>{refreshing ? 'Đang làm mới…' : 'Làm mới'}</span>
        </button>
      </div>

      {/* Tab Content */}
      <section
        role="tabpanel"
        id={`ahp-panel-${tab}`}
        aria-labelledby={`ahp-tab-${tab}`}
      >
        {tab === 'hosts' ? (
          <HostSubscriptionTable
            rows={hostRows}
            plans={plans}
            loading={!loaded}
            error={error}
            busy={busy}
            /* hiển thị phụ thuộc nhánh của tab === 'hosts' · xét manual && inFlightRef.current · cập nhật qua setRefreshing, setPlans, setOverview. E02641 → H02087. */ onRetry={() => loadData({ manual: true })}
            /* hiển thị phụ thuộc nhánh của tab === 'hosts' · cập nhật qua setModalError, setDrawerHostId, setDrawerOpen. E02642 → H02090. */ onGrantHost={openGrantDrawer}
            /* hiển thị phụ thuộc nhánh của tab === 'hosts' · cập nhật qua setRevokeError, setRevokeTarget. E02643. */ onRevokeHost={host => {
              setRevokeError('');
              setRevokeTarget(host);
            }}
          />
        ) : !loaded ? (
          <div className="ahp-catalog-grid is-compact" role="status" aria-label="Đang tải danh mục gói">
            {[0, 1].map(idx => (
              <div className="ahp-skeleton-card" key={idx}>
                <div className="ahp-sk" style={{ width: '36%', height: 22 }} />
                <div className="ahp-sk" style={{ width: '58%', height: 28 }} />
                <div className="ahp-sk" style={{ width: '88%', height: 14 }} />
                <div className="ahp-sk" style={{ width: '42%', height: 34 }} />
                <div className="ahp-sk" style={{ width: '100%', height: 52 }} />
                <div className="ahp-sk" style={{ width: '100%', height: 42, marginTop: 'auto' }} />
              </div>
            ))}
          </div>
        ) : (
          <>
            {tab === 'catalog' && (
              <div className={`ahp-catalog-grid ${catalogIsCompact ? 'is-compact' : ''}`}>
                {plans.map(plan => (
                  <AdminPlanCatalogCard
                    key={plan.id}
                    plan={plan}
                    busy={busy}
                    /* hiển thị phụ thuộc tab === 'catalog' · cập nhật qua setModalError, setEditTarget. E02644 → H02089. */ onEdit={openEditModal}
                    /* hiển thị phụ thuộc tab === 'catalog' · cập nhật qua setToggleTarget. E02645. Setter cục bộ, xem effect khi giá trị đổi. */ onToggle={setToggleTarget}
                  />
                ))}

                <CreatePlanShortcutCard /* khóa khi busy · hiển thị phụ thuộc tab === 'catalog' · cập nhật qua setModalError, setEditTarget. E02646 → H02088. */ onCreate={openCreateModal} disabled={busy} />
              </div>
            )}

            {tab === 'history' && (
              <SubscriptionHistoryTable rows={historyRows} hosts={hostRows} />
            )}
          </>
        )}
      </section>

      {/* 7. Create / Edit Plan Modal */}
      {editTarget !== undefined && (
        <PlanFormDialog
          initialPlan={editTarget}
          busy={busy}
          serverError={modalError}
          /* hiển thị phụ thuộc editTarget !== undefined · xét busy · cập nhật qua setBusy, setModalError, setMessage. E02647 → H02091. */ onSave={handleSavePlan}
          /* hiển thị phụ thuộc editTarget !== undefined · cập nhật qua setEditTarget. E02648. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setEditTarget(undefined)}
        />
      )}

      {/* 8. Assign Plan Right-Side Drawer */}
      {drawerOpen && (
        <AssignPlanDrawer
          initialHostId={drawerHostId}
          knownHosts={hostRows}
          plans={plans}
          busy={busy}
          serverError={modalError}
          /* hiển thị phụ thuộc drawerOpen · xét busy · cập nhật qua setBusy, setModalError, setMessage. E02649 → H02092. */ onConfirmGrant={handleConfirmGrant}
          /* hiển thị phụ thuộc drawerOpen · cập nhật qua setDrawerOpen. E02650. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDrawerOpen(false)}
        />
      )}

      {/* 9. Dedicated Revoke Subscription Dialog */}
      <RevokeSubscriptionDialog
        host={revokeTarget}
        busy={busy}
        serverError={revokeError}
        /* xét !host || busy · cập nhật qua setBusy, setRevokeError, setMessage. E02651 → H02094. Đích có thể có A00157. */ onConfirm={handleConfirmRevoke}
        /* cập nhật qua setRevokeError, setRevokeTarget. E02652. */ onClose={() => {
          setRevokeError('');
          setRevokeTarget(null);
        }}
      />

      {/* Confirmation Modal for Toggle Plan Active/Inactive */}
      {toggleTarget && (
        <Modal
          title={
            toggleTarget.active
              ? `Ngừng cung cấp gói "${toggleTarget.name}"?`
              : `Mở cung cấp lại gói "${toggleTarget.name}"?`
          }
          maxWidth="460px"
          className="ahp-modal"
          closeDisabled={busy}
          /* hiển thị phụ thuộc toggleTarget · cập nhật qua setToggleTarget. E02653. */ onClose={() => { if (!busy) setToggleTarget(null); }}
          footer={
            <div className="ahp-modal-footer">
              <button
                type="button"
                className="ahp-btn ahp-btn-secondary"
                disabled={busy}
                /* «Hủy bỏ» · khóa khi busy · hiển thị phụ thuộc toggleTarget · cập nhật qua setToggleTarget. E02654. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setToggleTarget(null)}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                className={`ahp-btn ${toggleTarget.active ? 'ahp-btn-danger' : 'ahp-btn-primary'}`}
                disabled={busy}
                /* khóa khi busy · hiển thị phụ thuộc toggleTarget · xét !toggleTarget || busy · cập nhật qua setBusy, setError, setMessage. E02655 → H02093. */ onClick={handleConfirmToggle}
              >
                {busy
                  ? 'Đang xử lý…'
                  : toggleTarget.active
                  ? 'Ngừng cung cấp'
                  : 'Mở cung cấp lại'}
              </button>
            </div>
          }
        >
          <div className="ahp-confirm-body">
            <p>
              {toggleTarget.active
                ? 'Gói sẽ không còn hiển thị để cấp mới hoặc chọn trong danh mục chủ trọ. Các chủ trọ đã được cấp gói này vẫn tiếp tục giữ hiệu lực đến hết hạn.'
                : 'Gói sẽ xuất hiện trở lại trong danh mục và có thể được chọn khi cấp gói cho chủ trọ.'}
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
