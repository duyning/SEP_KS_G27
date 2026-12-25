/*
 * Module Quảng cáo và Đẩy nổi bật · Web React.
 * Trung tâm Quản trị Quảng cáo dành riêng cho Admin Portal:
 *   - /admin/advertisements              (Tổng quan doanh thu, CTR, biểu đồ theo ngày)
 *   - /admin/advertisements/packages     (Quản lý gói giá động cho Nhà trọ, Dịch vụ, Cộng đồng)
 *   - /admin/advertisements/campaigns    (Quản lý toàn bộ chiến dịch & đình chỉ vi phạm)
 *   - /admin/advertisements/placements   (Cấu hình vị trí hiển thị, maxSlots, feedInterval & rotationMode)
 *   - /admin/advertisements/transactions (Quản lý giao dịch payOS prefix ADS & xác nhận hoàn tiền thực tế)
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ban,
  BarChart3,
  Clock3,
  Coins,
  Eye,
  Layers,
  LayoutGrid,
  Megaphone,
  MousePointerClick,
  Receipt,
  Save,
  X,
} from 'lucide-react';
import {
  AD_PAYMENT_STATUS_META,
  AD_STATUS_META,
  AD_TARGET_TYPE_LABELS,
  advertisementApi,
  formatAdDateTime,
  formatAdMoney,
} from '../../services/advertisements.js';
import { useToast } from '../../components/PortalUI.jsx';
import AdminAdPackagesPanel from './AdminAdPackagesPanel.jsx';
import '../../styles/advertisements.css';
import '../../styles/admin-ad-packages.css';

const ADMIN_TABS = [
  { key: 'overview', label: 'Tổng quan & Doanh thu', to: '/admin/advertisements', icon: BarChart3 },
  { key: 'packages', label: 'Gói quảng cáo', to: '/admin/advertisements/packages', icon: Layers },
  { key: 'campaigns', label: 'Chiến dịch', to: '/admin/advertisements/campaigns', icon: Megaphone },
  { key: 'placements', label: 'Vị trí hiển thị', to: '/admin/advertisements/placements', icon: LayoutGrid },
  { key: 'transactions', label: 'Giao dịch', to: '/admin/advertisements/transactions', icon: Receipt },
];

export default function AdminAdvertisementsPage({ activeSection = 'overview' }) {
  const notify = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dữ liệu các tab
  const [overview, setOverview] = useState(null);

  const [packages, setPackages] = useState([]);
  const packagesPanelRef = useRef(null);

  const [campaigns, setCampaigns] = useState([]);
  const [campFilterType, setCampFilterType] = useState('');
  const [campFilterStatus, setCampFilterStatus] = useState('');

  const [placements, setPlacements] = useState([]);
  const [placementEdits, setPlacementEdits] = useState({});

  const [transactions, setTransactions] = useState([]);
  const [txStatusFilter, setTxStatusFilter] = useState('');
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundRef, setRefundRef] = useState('');
  const [refundNote, setRefundNote] = useState('');

  const loadSection = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (activeSection === 'overview') {
        setOverview(await advertisementApi.adminOverview(14));
      } else if (activeSection === 'packages') {
        const [pkgList, placementList] = await Promise.all([
          advertisementApi.adminPackages(),
          advertisementApi.adminPlacements().catch(() => []),
        ]);
        setPackages(Array.isArray(pkgList) ? pkgList : []);
        setPlacements(Array.isArray(placementList) ? placementList : []);
      } else if (activeSection === 'campaigns') {
        const list = await advertisementApi.adminCampaigns({
          targetType: campFilterType,
          status: campFilterStatus,
        });
        setCampaigns(Array.isArray(list) ? list : []);
      } else if (activeSection === 'placements') {
        const list = await advertisementApi.adminPlacements();
        const rows = Array.isArray(list) ? list : [];
        setPlacements(rows);
        const edits = {};
        for (const p of rows) {
          edits[p.placementId] = {
            name: p.name,
            maxSlots: p.maxSlots,
            feedInterval: p.feedInterval ?? '',
            rotationMode: p.rotationMode,
            enabled: p.enabled,
            description: p.description || '',
          };
        }
        setPlacementEdits(edits);
      } else if (activeSection === 'transactions') {
        const list = await advertisementApi.adminTransactions(txStatusFilter);
        setTransactions(Array.isArray(list) ? list : []);
      }
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu quản trị quảng cáo.');
    } finally {
      setLoading(false);
    }
  }, [activeSection, campFilterType, campFilterStatus, txStatusFilter]);

  useEffect(() => {
    void loadSection();
  }, [loadSection]);

  async function handleSuspendCampaign(c) {
    const reason = window.prompt(`Nhập lý do đình chỉ chiến dịch #${c.campaignId} (${c.targetTitle}):`);
    if (!reason || !reason.trim()) return;
    try {
      await advertisementApi.adminSuspendCampaign(c.campaignId, reason.trim());
      notify?.('Đã đình chỉ chiến dịch.', 'success');
      await loadSection();
    } catch (err) {
      notify?.(err.message || 'Không thể đình chỉ chiến dịch.', 'error');
    }
  }

  async function handleSavePlacement(placementId) {
    const edit = placementEdits[placementId];
    if (!edit) return;
    try {
      await advertisementApi.adminUpdatePlacement(placementId, {
        name: edit.name,
        maxSlots: Number(edit.maxSlots),
        feedInterval: edit.feedInterval === '' ? null : Number(edit.feedInterval),
        rotationMode: edit.rotationMode,
        enabled: Boolean(edit.enabled),
        description: edit.description,
      });
      notify?.('Đã lưu cấu hình vị trí hiển thị.', 'success');
      await loadSection();
    } catch (err) {
      notify?.(err.message || 'Không thể cập nhật vị trí hiển thị.', 'error');
    }
  }

  async function handleConfirmRefund(e) {
    e.preventDefault();
    if (!refundTarget || !refundRef.trim()) return;
    try {
      await advertisementApi.adminConfirmRefund(refundTarget.orderId, {
        bankReference: refundRef.trim(),
        note: refundNote.trim(),
      });
      notify?.('Đã xác nhận hoàn tiền thực tế.', 'success');
      setRefundTarget(null);
      setRefundRef('');
      setRefundNote('');
      await loadSection();
    } catch (err) {
      notify?.(err.message || 'Không thể xác nhận hoàn tiền.', 'error');
    }
  }

  const maxSeriesRevenue = Math.max(
    1,
    ...(overview?.revenueSeries || []).map(p => Number(p.revenue || 0))
  );

  return (
    <div className="nh-ad-page nh-ad-admin-page">
      {/* Sub-navigation 5 routes Admin Advertisements — underline clean tabs không khung viền */}
      <nav className="nh-ad-admin-nav" aria-label="Phân mục quản lý quảng cáo">
        {ADMIN_TABS.map(tab => {
          const Icon = tab.icon;
          const active = activeSection === tab.key;
          return (
            <Link
              key={tab.key}
              to={tab.to}
              className={`nh-ad-admin-nav-tab${active ? ' is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      {error && activeSection !== 'packages' && (
        <div className="nh-ad-alert is-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* ===== TAB 1: TỔNG QUAN & DOANH THU ===== */}
      {activeSection === 'overview' && (
        <>
          {loading || !overview ? (
            <div className="nh-ad-card">
              <div className="nh-ad-empty-inline">Đang tải số liệu tổng quan quảng cáo...</div>
            </div>
          ) : (
            <>
              <section className="nh-ad-kpi-grid">
                <div className="nh-ad-kpi-card">
                  <div className="nh-ad-kpi-label">
                    <span>Tổng doanh thu QC</span>
                    <Coins size={16} color="#0F766E" />
                  </div>
                  <div className="nh-ad-kpi-value" style={{ color: '#0F766E' }}>
                    {formatAdMoney(overview.totalRevenue)}
                  </div>
                  <div className="nh-ad-kpi-sub">
                    Nhà trọ: {formatAdMoney(overview.revenueByTargetType?.PROPERTY)} · Dịch vụ:{' '}
                    {formatAdMoney(overview.revenueByTargetType?.SERVICE_POST)} · Cộng đồng:{' '}
                    {formatAdMoney(overview.revenueByTargetType?.COMMUNITY_POST)}
                  </div>
                </div>

                <div className="nh-ad-kpi-card">
                  <div className="nh-ad-kpi-label">
                    <span>Chiến dịch hoạt động</span>
                    <Megaphone size={16} color="#059669" />
                  </div>
                  <div className="nh-ad-kpi-value">{overview.activeCampaigns}</div>
                  <div className="nh-ad-kpi-sub">
                    Tổng: {overview.totalCampaigns}
                  </div>
                </div>

                <div className="nh-ad-kpi-card">
                  <div className="nh-ad-kpi-label">
                    <span>Đã hết hạn</span>
                    <Clock3 size={16} color="#D97706" />
                  </div>
                  <div className="nh-ad-kpi-value">
                    {overview.expiredCampaigns}
                  </div>
                  <div className="nh-ad-kpi-sub">Đình chỉ: {overview.suspendedCampaigns}</div>
                </div>

                <div className="nh-ad-kpi-card">
                  <div className="nh-ad-kpi-label">
                    <span>Hiển thị / Click (CTR)</span>
                    <MousePointerClick size={16} color="#2563EB" />
                  </div>
                  <div className="nh-ad-kpi-value">
                    {Number(overview.totalImpressions || 0).toLocaleString('vi-VN')} /{' '}
                    {Number(overview.totalClicks || 0).toLocaleString('vi-VN')}
                  </div>
                  <div className="nh-ad-kpi-sub">CTR trung bình: {overview.overallCtrPercent}%</div>
                </div>
              </section>

              {/* Biểu đồ doanh thu 14 ngày gần nhất */}
              <section className="nh-ad-card">
                <div className="nh-ad-card-head">
                  <h2>Biểu đồ doanh thu quảng cáo 14 ngày gần nhất</h2>
                </div>
                <div className="nh-ad-bar-chart" aria-label="Biểu đồ doanh thu theo ngày">
                  {(overview.revenueSeries || []).map(pt => {
                    const heightPct = Math.max(4, Math.round((Number(pt.revenue || 0) / maxSeriesRevenue) * 120));
                    return (
                      <div
                        key={pt.date}
                        className="nh-ad-bar-col"
                        title={`${pt.date}: ${formatAdMoney(pt.revenue)} (${pt.paidOrders} đơn, ${pt.impressions} imp, ${pt.clicks} click)`}
                      >
                        <div className="nh-ad-bar-fill" style={{ height: `${heightPct}px` }} />
                        <span className="nh-ad-bar-label">{String(pt.date).slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </>
      )}

      {/* ===== TAB 2: QUẢN LÝ GÓI QUẢNG CÁO (SEGMENTED CONTROL + 3 CARD TRỰC QUAN + ƯU ĐÃI) ===== */}
      {activeSection === 'packages' && (
        <AdminAdPackagesPanel
          ref={packagesPanelRef}
          packages={packages}
          placements={placements}
          loading={loading}
          error={error}
          onRetry={() => void loadSection()}
          onPackagesChange={setPackages}
        />
      )}

      {/* ===== TAB 3: QUẢN LÝ CHIẾN DỊCH ===== */}
      {activeSection === 'campaigns' && (
        <section className="nh-ad-card">
          <div className="nh-ad-card-head">
            <h2>Danh sách toàn bộ chiến dịch ({campaigns.length})</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select
                value={campFilterType}
                onChange={e => setCampFilterType(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
              >
                <option value="">Tất cả loại QC</option>
                <option value="PROPERTY">Nhà trọ</option>
                <option value="SERVICE_POST">Dịch vụ</option>
                <option value="COMMUNITY_POST">Cộng đồng</option>
              </select>
              <select
                value={campFilterStatus}
                onChange={e => setCampFilterStatus(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
              >
                <option value="">Tất cả trạng thái</option>
                {Object.entries(AD_STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="nh-ad-empty-inline">Đang tải chiến dịch...</div>
          ) : campaigns.length === 0 ? (
            <div className="nh-ad-empty-inline">Chưa có chiến dịch phù hợp bộ lọc.</div>
          ) : (
            <div className="nh-ad-table-wrap">
              <table className="nh-ad-table">
                <thead>
                  <tr>
                    <th>Chiến dịch</th>
                    <th>Chủ sở hữu</th>
                    <th>Gói & Chi tiêu</th>
                    <th>Trạng thái</th>
                    <th>Hiệu quả (Imp / Click / CTR)</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map(c => {
                    const meta = AD_STATUS_META[c.status] || AD_STATUS_META.DRAFT;
                    return (
                      <tr key={c.campaignId}>
                        <td>
                          <strong>{c.targetTitle}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            #{c.campaignId} · {AD_TARGET_TYPE_LABELS[c.targetType]}
                          </div>
                        </td>
                        <td>
                          <strong>{c.ownerName}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{c.ownerEmail}</div>
                        </td>
                        <td>
                          <strong>{c.packageName}</strong>
                          <div style={{ fontSize: 12, color: '#0f766e' }}>
                            Đã thu: {formatAdMoney(c.totalSpent)}
                          </div>
                        </td>
                        <td>
                          <span className={`nh-ad-pill is-${meta.tone}`}>{meta.label}</span>
                        </td>
                        <td>
                          <Eye size={13} style={{ verticalAlign: 'middle' }} /> {c.impressions} ·{' '}
                          <strong>{c.clicks}</strong> click ({c.ctrPercent}%)
                        </td>
                        <td>
                          {['ACTIVE', 'PAUSED', 'PENDING_PAYMENT'].includes(c.status) && (
                            <button
                              type="button"
                              className="nh-ad-btn is-danger is-sm"
                              onClick={() => void handleSuspendCampaign(c)}
                            >
                              <Ban size={13} /> Đình chỉ
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ===== TAB 4: QUẢN LÝ VỊ TRÍ HIỂN THỊ ===== */}
      {activeSection === 'placements' && (
        <section className="nh-ad-card">
          <div className="nh-ad-card-head">
            <h2>Cấu hình vị trí hiển thị & số slot tối đa</h2>
          </div>
          {loading ? (
            <div className="nh-ad-empty-inline">Đang tải cấu hình vị trí...</div>
          ) : (
            <div className="nh-ad-table-wrap">
              <table className="nh-ad-table">
                <thead>
                  <tr>
                    <th>Mã vị trí</th>
                    <th>Tên & Loại</th>
                    <th>Max slots</th>
                    <th>Khoảng chèn feed</th>
                    <th>Luân phiên</th>
                    <th>Bật</th>
                    <th>Lưu</th>
                  </tr>
                </thead>
                <tbody>
                  {placements.map(p => {
                    const ed = placementEdits[p.placementId] || p;
                    return (
                      <tr key={p.placementId}>
                        <td><code>{p.code}</code></td>
                        <td>
                          <strong>{p.name}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            {AD_TARGET_TYPE_LABELS[p.targetType]}
                          </div>
                        </td>
                        <td>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={ed.maxSlots}
                            onChange={e =>
                              setPlacementEdits(prev => ({
                                ...prev,
                                [p.placementId]: { ...ed, maxSlots: e.target.value },
                              }))
                            }
                            style={{ width: 68, padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1' }}
                          />
                        </td>
                        <td>
                          {p.targetType === 'COMMUNITY_POST' ? (
                            <input
                              type="number"
                              min={3}
                              max={20}
                              value={ed.feedInterval}
                              onChange={e =>
                                setPlacementEdits(prev => ({
                                  ...prev,
                                  [p.placementId]: { ...ed, feedInterval: e.target.value },
                                }))
                              }
                              style={{ width: 68, padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1' }}
                            />
                          ) : (
                            <span style={{ color: '#94a3b8' }}>—</span>
                          )}
                        </td>
                        <td>
                          <select
                            value={ed.rotationMode}
                            onChange={e =>
                              setPlacementEdits(prev => ({
                                ...prev,
                                [p.placementId]: { ...ed, rotationMode: e.target.value },
                              }))
                            }
                            style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #cbd5e1' }}
                          >
                            <option value="FAIR_ROUND_ROBIN">Luân phiên công bằng</option>
                            <option value="PRIORITY_WEIGHTED">Ưu tiên trọng số gói</option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="checkbox"
                            checked={Boolean(ed.enabled)}
                            onChange={e =>
                              setPlacementEdits(prev => ({
                                ...prev,
                                [p.placementId]: { ...ed, enabled: e.target.checked },
                              }))
                            }
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="nh-ad-btn is-primary is-sm"
                            onClick={() => void handleSavePlacement(p.placementId)}
                          >
                            <Save size={13} /> Lưu
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ===== TAB 5: GIAO DỊCH QUẢNG CÁO PAYOS ===== */}
      {activeSection === 'transactions' && (
        <section className="nh-ad-card">
          <div className="nh-ad-card-head">
            <h2>Giao dịch thanh toán quảng cáo ({transactions.length})</h2>
            <select
              value={txStatusFilter}
              onChange={e => setTxStatusFilter(e.target.value)}
              style={{ padding: '7px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
            >
              <option value="">Tất cả trạng thái</option>
              {Object.entries(AD_PAYMENT_STATUS_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
          {loading ? (
            <div className="nh-ad-empty-inline">Đang tải danh sách giao dịch...</div>
          ) : transactions.length === 0 ? (
            <div className="nh-ad-empty-inline">Chưa có giao dịch quảng cáo nào.</div>
          ) : (
            <div className="nh-ad-table-wrap">
              <table className="nh-ad-table">
                <thead>
                  <tr>
                    <th>Mã ADS</th>
                    <th>Người mua & Đối tượng</th>
                    <th>Yêu cầu / Thực nhận</th>
                    <th>Trạng thái</th>
                    <th>Thời gian</th>
                    <th>Đối soát</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(o => {
                    const meta = AD_PAYMENT_STATUS_META[o.paymentStatus] || AD_PAYMENT_STATUS_META.PENDING;
                    const canConfirmRefund = ['REFUND_REQUESTED', 'OVERPAID', 'PARTIALLY_PAID'].includes(o.paymentStatus);
                    return (
                      <tr key={o.orderId}>
                        <td>
                          <code className="nh-ad-order-code">{o.orderCode}</code>
                          <div style={{ fontSize: 11.5, color: '#64748b' }}>
                            {o.orderType === 'RENEWAL' ? 'Gia hạn' : 'Mua mới'}
                          </div>
                        </td>
                        <td>
                          <strong>{o.buyerName}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{o.targetTitle}</div>
                        </td>
                        <td>
                          <strong>{formatAdMoney(o.expectedAmount)}</strong>
                          {o.receivedAmount != null && (
                            <div style={{ fontSize: 12, color: '#059669' }}>
                              Nhận: {formatAdMoney(o.receivedAmount)}
                            </div>
                          )}
                          {o.mismatchNote && (
                            <div style={{ fontSize: 11.5, color: '#dc2626' }}>{o.mismatchNote}</div>
                          )}
                        </td>
                        <td>
                          <span className={`nh-ad-pill is-${meta.tone}`}>{meta.label}</span>
                        </td>
                        <td style={{ fontSize: 12 }}>
                          <div>Tạo: {formatAdDateTime(o.createdAt)}</div>
                          {o.paidAt && <div>TT: {formatAdDateTime(o.paidAt)}</div>}
                        </td>
                        <td>
                          {canConfirmRefund && (
                            <button
                              type="button"
                              className="nh-ad-btn is-secondary is-sm"
                              onClick={() => {
                                setRefundTarget(o);
                                setRefundRef('');
                                setRefundNote('');
                              }}
                            >
                              Xác nhận hoàn tiền
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Modal xác nhận hoàn tiền thực tế (Admin) */}
      {refundTarget && (
        <div className="nh-ad-modal-backdrop" role="presentation" onClick={() => setRefundTarget(null)}>
          <div className="nh-ad-modal" style={{ width: 'min(480px, 100%)' }} role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <header className="nh-ad-modal-header">
              <div className="nh-ad-modal-title-group">
                <span className="nh-ad-modal-icon"><Receipt size={20} /></span>
                <div>
                  <h2>Xác nhận hoàn tiền thực tế</h2>
                  <p>Đơn {refundTarget.orderCode} · {formatAdMoney(refundTarget.receivedAmount || refundTarget.expectedAmount)}</p>
                </div>
              </div>
              <button type="button" className="nh-ad-modal-close" onClick={() => setRefundTarget(null)}>
                <X size={18} />
              </button>
            </header>
            <form onSubmit={handleConfirmRefund} style={{ display: 'contents' }}>
              <div className="nh-ad-modal-body">
                <div className="nh-ad-field">
                  <label>Mã tham chiếu giao dịch hoàn tiền ngân hàng *</label>
                  <input
                    value={refundRef}
                    onChange={e => setRefundRef(e.target.value)}
                    placeholder="VD: FT26356091823"
                    required
                  />
                </div>
                <div className="nh-ad-field">
                  <label>Ghi chú đối soát</label>
                  <textarea
                    rows={3}
                    value={refundNote}
                    onChange={e => setRefundNote(e.target.value)}
                  />
                </div>
              </div>
              <footer className="nh-ad-modal-footer">
                <button type="button" className="nh-ad-btn is-secondary" onClick={() => setRefundTarget(null)}>
                  Hủy
                </button>
                <button type="submit" className="nh-ad-btn is-primary">
                  Xác nhận đã hoàn tiền
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
