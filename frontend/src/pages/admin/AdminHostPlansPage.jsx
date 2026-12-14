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

export default function AdminHostPlansPage() {
  const [plans, setPlans] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState('catalog');

  const [editTarget, setEditTarget] = useState(undefined); // undefined = closed, null = create new, object = edit
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerHostId, setDrawerHostId] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);
  const [revokeTarget, setRevokeTarget] = useState(null);

  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [revokeError, setRevokeError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const inFlightRef = useRef(false);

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

  useEffect(() => {
    loadData();
  }, [loadData]);
  useRealtime(()=>{if(!inFlightRef.current)loadData();},{types:['host.plan.*'],scopes:['admin','public']});

  function openCreateModal() {
    setModalError('');
    setEditTarget(null);
  }

  function openEditModal(plan) {
    setModalError('');
    setEditTarget({ ...plan, features: extractPlanFeatures(plan) });
  }

  function openGrantDrawer(hostId = '') {
    setModalError('');
    setDrawerHostId(String(hostId || ''));
    setDrawerOpen(true);
  }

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
            onClick={openCreateModal}
            disabled={busy}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Tạo gói mới</span>
          </button>

          <button
            type="button"
            className="ahp-btn ahp-btn-primary"
            onClick={() => openGrantDrawer()}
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
            onClick={() => setMessage('')}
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
            onClick={() => loadData({ manual: true })}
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
              onClick={() => setTab(item.key)}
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
          onClick={() => loadData({ manual: true })}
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
            onRetry={() => loadData({ manual: true })}
            onGrantHost={openGrantDrawer}
            onRevokeHost={host => {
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
                    onEdit={openEditModal}
                    onToggle={setToggleTarget}
                  />
                ))}

                <CreatePlanShortcutCard onCreate={openCreateModal} disabled={busy} />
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
          onSave={handleSavePlan}
          onClose={() => setEditTarget(undefined)}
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
          onConfirmGrant={handleConfirmGrant}
          onClose={() => setDrawerOpen(false)}
        />
      )}

      {/* 9. Dedicated Revoke Subscription Dialog */}
      <RevokeSubscriptionDialog
        host={revokeTarget}
        busy={busy}
        serverError={revokeError}
        onConfirm={handleConfirmRevoke}
        onClose={() => {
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
          onClose={() => { if (!busy) setToggleTarget(null); }}
          footer={
            <div className="ahp-modal-footer">
              <button
                type="button"
                className="ahp-btn ahp-btn-secondary"
                disabled={busy}
                onClick={() => setToggleTarget(null)}
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                className={`ahp-btn ${toggleTarget.active ? 'ahp-btn-danger' : 'ahp-btn-primary'}`}
                disabled={busy}
                onClick={handleConfirmToggle}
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
